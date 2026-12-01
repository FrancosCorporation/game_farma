// F2 — Painel do computador: consulta de bulário/diretrizes do caso (registra +10 via game).
import { t } from './i18n.js';
import { SFX } from '../audio/sfx.js';
import { lockModalFocus, restoreFocus } from './focus.js';

const $ = (id) => document.getElementById(id);

const DIRETRIZES_FIXAS = [
  () => t('bulario.dir1'),
  () => t('bulario.dir2'),
  () => t('bulario.dir3'),
];

export function initBulario({ game, aoFechar }) {
  const painel = $('bulario');
  const corpo = $('bulario-corpo');
  let focoAnterior = null;
  let liberarModal = null;

  const card = (html, cls = '') => `<div class="bulario-card ${cls}">${html}</div>`;
  const h = (txt) => `<h3 class="text-xs uppercase tracking-wide text-slate-400 mb-1">${txt}</h3>`;

  function render(caso) {
    corpo.innerHTML = [
      h(t('bulario.pedido')),
      card(`<b>${caso.pedido}</b>`),
      // O computador apresenta a fonte de consulta. A avaliação do caso e a
      // escolha do teste pertencem ao jogador e são explicadas no relatório.
      caso.id === 'carla_dengue' && !game.testeRapido?.executado
        ? card(t('bulario.avaliacaoPendente'))
        : caso.contraindicado
          ? card(`<b class="text-red-300">⚠ ${t('bulario.contraindicado')}</b><br><span class="text-xs">${caso.contraindicado.motivo}</span>`, 'bulario-alerta')
          : '',
      caso.id === 'carla_dengue' && game.testeRapido?.executado
        ? card(`<b class="text-teal-300">${t('bulario.resultadoNs1')}</b> ${t('bulario.resultadoPositivo')}`)
        : '',
      caso.id !== 'carla_dengue' && caso.testeRapido?.indicado
        ? card(`<b class="text-teal-300">🧪 ${t('bulario.teste')}:</b> ${caso.testeRapido.tipo}`)
        : '',
      h(t('bulario.prateleira')),
      ...caso.prateleira.map((p) => card(`<b>${p.nome}</b>`)),
      h(t('bulario.diretrizes')),
      ...DIRETRIZES_FIXAS.map((d) => card(`<span class="text-xs leading-relaxed">${d()}</span>`)),
    ].filter(Boolean).join('');
  }

  function abrir() {
    const caso = game.case;
    if (!caso) return;
    if (painel.hidden) focoAnterior = document.activeElement;
    if (!game.consultaBulario) game.registrarConsultaBulario();
    render(caso);
    painel.hidden = false;
    liberarModal?.();
    liberarModal = lockModalFocus(painel);
    $('btn-bulario-fechar').focus();
  }

  function fechar() {
    if (painel.hidden) return;
    painel.hidden = true;
    liberarModal?.();
    liberarModal = null;
    const retorno = focoAnterior;
    focoAnterior = null;
    aoFechar?.();
    restoreFocus(retorno, $('btn-hud-pc')); 
  }

  $('btn-bulario-fechar').addEventListener('click', () => {
    try { SFX.pop(); } catch { /* opcional */ }
    fechar();
  });

  return { abrir, fechar, aberto: () => !painel.hidden };
}
