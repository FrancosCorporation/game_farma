// F3 — Minigame TLAC: passos guiados → temporizador (~5 s) → resultado do caso.testeRapido.
// Com indicação concluída → game.registrarTesteRapido(resultado). Sem indicação → não registra.
import { t } from './i18n.js';
import { SFX } from '../audio/sfx.js';
import { lockModalFocus, restoreFocus } from './focus.js';
import { renderTlacResult } from './tlacResult.js';

const $ = (id) => document.getElementById(id);

const PASSOS = ['tlac.passo1', 'tlac.passo2', 'tlac.passo3', 'tlac.passo4'];
const DUR_TIMER = 5; // segundos "em jogo"

export function initTlac({ game, pov, pharmacy, aoFechar }) {
  const painel = $('tlac');
  const elTipo = $('tlac-tipo');
  const elPassos = $('tlac-passos');
  const elTimer = $('tlac-timer');
  const elTimerFill = $('tlac-timer-fill');
  const elTimerNum = $('tlac-timer-num');
  const elResultado = $('tlac-resultado');
  const elStatusCena = $('tlac-scene-status');
  const btnFechar = $('btn-tlac-fechar');

  let passo = 0;
  let timerId = null;
  let concluido = false;
  let focoAnterior = null;
  let liberarModal = null;

  const pararTimer = () => { if (timerId) { clearInterval(timerId); timerId = null; } };

  function renderPassos() {
    const li = (label, estado, idx) => `
      <li class="tlac-passo ${estado}">
        <span class="tlac-num">${idx + 1}</span>
        <span class="flex-1">${label}</span>
        ${estado === 'atual' ? `<button type="button" class="tlac-btn" data-passo="${idx}">${t('tlac.executar')}</button>` : estado === 'feito' ? '<span class="tlac-check">✓</span>' : ''}
      </li>`;
    elPassos.innerHTML = PASSOS.map((k, i) => {
      const estado = i < passo ? 'feito' : i === passo ? 'atual' : 'futuro';
      return li(t(k), estado, i);
    }).join('');
    // foco no botão do passo atual (acessível por teclado)
    const btn = elPassos.querySelector('button[data-passo]');
    if (btn) btn.focus();
  }

  function iniciarTimer(caso) {
    elTimer.hidden = false;
    elTimerFill.style.width = '0%';
    const t0 = performance.now();
    let ultimoBeep = -1;
    timerId = setInterval(() => {
      const s = (performance.now() - t0) / 1000;
      const p = Math.min(1, s / DUR_TIMER);
      elTimerFill.style.width = `${p * 100}%`;
      elTimerNum.textContent = `${Math.max(0, Math.ceil(DUR_TIMER - s))}s`;
      const seg = Math.floor(s);
      if (seg > ultimoBeep && seg < DUR_TIMER) { ultimoBeep = seg; SFX.pop(); }
      if (p >= 1) {
        pararTimer();
        concluir(caso);
      }
    }, 50);
  }

  function mostrarResultado(caso, resultado, positivo) {
    if (caso.id === 'carla_dengue') {
      elResultado.className = 'tlac-resultado tlac-neutro';
      elResultado.textContent = t('tlac.resultadoComputador');
      elResultado.hidden = false;
    } else {
      renderTlacResult(elResultado, { resultado, positivo, semResultado: resultado == null, t });
    }
  }

  function concluir(caso) {
    concluido = true;
    elResultado.setAttribute('role', 'status');
    elResultado.setAttribute('aria-live', 'polite');
    elTimer.hidden = true;
    painel.classList.remove('tlac-cena-3d');
    const resultado = caso.testeRapido.resultado;
    const positivo = /positiv/i.test(String(resultado || ''));
    mostrarResultado(caso, resultado, positivo);
    game.registrarTesteRapido(resultado);
    if (positivo && caso.id !== 'carla_dengue') SFX.redFlag();
    else SFX.chime();
  }

  function renderNaoIndicado() {
    elPassos.innerHTML = '';
    elTimer.hidden = true;
    elResultado.hidden = false;
    elResultado.className = 'tlac-resultado tlac-neutro';
    elResultado.textContent = t('tlac.naoIndicado');
  }

  function abrir() {
    const caso = game.case;
    if (!caso) return;
    if (painel.hidden) focoAnterior = document.activeElement;
    pararTimer();
    concluido = Boolean(game.testeRapido?.executado);
    passo = concluido ? PASSOS.length : 0;
    elResultado.hidden = true;
    elTimer.hidden = true;
    elStatusCena.hidden = true;
    painel.classList.remove('tlac-cena-3d');
    const tr = caso.testeRapido;
    if (!tr?.indicado) {
      elTipo.textContent = '';
      renderNaoIndicado();
    } else {
      elTipo.textContent = `🧪 ${tr.tipo} — ${t('tlac.kit')}`;
      renderPassos();
      if (concluido) {
        const resultado = game.testeRapido.resultado;
        mostrarResultado(caso, resultado, /positiv/i.test(String(resultado || '')));
      }
    }
    painel.hidden = false;
    liberarModal?.();
    liberarModal = lockModalFocus(painel);
    const foco = elPassos.querySelector('button[data-passo]') || btnFechar;
    if (foco) foco.focus();
  }

  function fechar() {
    if (painel.hidden) return;
    pararTimer();
    painel.hidden = true;
    painel.classList.remove('tlac-cena-3d');
    elStatusCena.hidden = true;
    pharmacy?.cancelNs1Fingerstick?.();
    if (pov?.zonaAtual() === 'coleta') pov.irPara('paciente');
    liberarModal?.();
    liberarModal = null;
    aoFechar?.();
    restoreFocus(focoAnterior, $('btn-hud-tlac'));
    focoAnterior = null;
  }

  elPassos.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-passo]');
    if (!b || concluido || game.testeRapido?.executado) return;
    const caso = game.case;
    if (!caso?.testeRapido?.indicado) return;
    SFX.pop();
    if (passo === 0 && /\bns1\b/i.test(caso.testeRapido.tipo || '')
      && pharmacy?.playNs1Fingerstick?.(game.avatar)) {
      const focoColeta = pharmacy.getNs1FingerstickDiagnostics?.().targetPosition;
      pov?.irPara('coleta', focoColeta ? { focus: focoColeta } : undefined);
      painel.classList.add('tlac-cena-3d');
      elStatusCena.textContent = t('tlac.coleta3d');
      elStatusCena.hidden = false;
    }
    // Uma execução representa o procedimento completo; os passos continuam
    // visíveis como orientação, sem pedir quatro cliques para o mesmo teste.
    passo = PASSOS.length;
    renderPassos();
    iniciarTimer(caso);
  });

  btnFechar.addEventListener('click', () => {
    SFX.pop();
    fechar();
  });

  return { abrir, fechar, aberto: () => !painel.hidden };
}
