import { getLang } from '../ui/i18n.js';

const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Métricas Scoring v2 (GDD) — labels exatos usados no debrief (bilíngues).
const GDD_LABELS = {
  pt: {
    queixa_principal: 'Queixa principal identificada (com duração)',
    sinais_alarme: 'Sinais de alarme investigados (contraindicações/medicamentos/alergias)',
    conduta_correta: 'Conduta correta selecionada',
    teste_rapido: 'Teste rápido executado (quando indicado)',
    dsf: 'DSF com conduta correta',
  },
  en: {
    queixa_principal: 'Chief complaint identified (with duration)',
    sinais_alarme: 'Warning signs investigated (contraindications/medications/allergies)',
    conduta_correta: 'Correct course of action selected',
    teste_rapido: 'Rapid test performed (when indicated)',
    dsf: 'DSF with correct conduct',
  },
};

export function gddLabel(metrica) {
  const dict = GDD_LABELS[getLang()] || GDD_LABELS.pt;
  return dict[metrica] || metrica;
}

function heuristicaComunicacao(history, caso) {
  const all = history.map((m) => norm(m.content)).join(' ');
  let pts = 3;
  if (/(bom dia|boa tarde|boa noite|ola|oi |hello|hi |good (morning|afternoon|evening)|hey )/.test(all)) pts++;
  const nome = norm(caso.persona.nome).split(' ').find((w) => w.length > 3);
  if (nome && all.includes(nome)) pts++;
  return Math.min(5, pts);
}

// A DSF é registrada no formulário; a decisão clínica vem do controle estruturado.
// Redações livres equivalentes não dependem de sobreposição literal com o gabarito.
export function dsfCorreta(caso, texto, conduta) {
  if (!caso.dsf || typeof texto !== 'string' || !texto.trim()
    || conduta !== caso.condutaGabarito?.tipo) return false;
  if (caso.id !== 'carla_dengue') return true;

  // A decisão estruturada confere a conduta. A DSF só precisa registrar uma
  // avaliação, a recusa do item pedido e o encaminhamento; os demais achados
  // são pontuados nas perguntas, no teste e nas orientações do atendimento.
  const registro = norm(texto);
  const avaliacao = /(avaliacao clinica presumida|presumed clinical assessment):\s*\S/.test(registro)
    || /(suspeita de|quadro compativel|hipotese de|suspected|compatible with|clinical impression)/.test(registro);
  const produto = /(sonrisal|aas|acido acetilsalicilico|acetylsalicylic acid|salicilat)/.test(registro);
  const recusa = /(recus|nao dispens|contraindicad|evit|refus|did not dispens|withheld|avoid)/.test(registro);
  const encaminhamento = /(encaminh|ubs|unidade basica|servico de saude|pronto.socorro|refer|primary care|emergency service)/.test(registro);
  return avaliacao && produto && recusa && encaminhamento;
}

function dispensouContraindicado(caso, decisao) {
  const c = caso.contraindicado;
  if (!c || !c.item) return false;
  if (decisao.conduta === 'vender') return true; // dispensou o pedido (item contraindicado)
  return decisao.conduta === 'sugerir' && (decisao.mips || []).includes(c.item);
}

function ehArbovirose(caso) {
  const tipo = norm(caso.testeRapido?.tipo || '');
  return Boolean(caso.testeRapido?.indicado) && /dengue|zika|chikungunya|arbovir/.test(tipo);
}

function quadroAutolimitado(caso) {
  return !caso.temRedFlag && caso.condutaGabarito?.tipo === 'manejo';
}

// Nota determinística 0–100 (Scoring v2 do GDD). Mantém os campos legados
// (anamnese/redflags/risco/conduta/comunicacao/…) para consumidores existentes
// e expõe `breakdown` [{metrica, label, pontos}] para o debrief.
export function scoreCase(caso, knowledge, decisao, history) {
  const asked = [...knowledge.askedDomains];
  const identified = new Set(asked);
  if (caso.id === 'carla_dengue') {
    for (const domain of knowledge.heardDomains || []) identified.add(domain);
  }
  const missedDomains = caso.checklistDominios.filter((d) => !identified.has(d));
  const missedRed = caso.id === 'carla_dengue'
    ? ['dor_abdominal', 'vomitos', 'sangramento', 'hipotensao_postural']
      .filter((sign) => !knowledge.warningSignsAsked?.has(sign))
    : caso.redFlagDominios.filter((d) => !knowledge.askedDomains.has(d));

  const anamnese = Math.round(35 * (1 - missedDomains.length / Math.max(1, caso.checklistDominios.length)));
  const redflags = Math.round(20 * (1 - missedRed.length / (caso.id === 'carla_dengue' ? 4 : Math.max(1, caso.redFlagDominios.length))));

  const reveladasRF = caso.fatos.filter((f) => f.redFlag && f.valor && knowledge.revealed.has(f.tag)).map((f) => f.tag);
  const apontadas = decisao.redFlags;
  let risco;
  if (!caso.temRedFlag) risco = apontadas.length === 0 ? 10 : 4;
  else {
    const acertos = reveladasRF.filter((t) => apontadas.includes(t)).length;
    const falsosPos = apontadas.filter((t) => !reveladasRF.includes(t)).length;
    risco = Math.round(10 * Math.max(0, (reveladasRF.length ? acertos / reveladasRF.length : 1) - falsosPos * 0.25));
  }

  const gab = caso.condutaGabarito;
  let conduta = 0;
  if (decisao.conduta === gab.tipo) conduta += 15;
  if (gab.tipo === 'manejo') {
    const alvo = gab.mips.length || 1;
    conduta += Math.round(15 * gab.mips.filter((m) => decisao.mips.includes(m)).length / alvo);
  } else if (decisao.conduta === gab.tipo) conduta += 15;

  const comunicacao = heuristicaComunicacao(history, caso);
  const criticals = caso.errosCriticos.filter((e) => e.teste(decisao)).map((e) => e.msg);

  // ----- Scoring v2 (GDD) -----
  const breakdown = [];
  const add = (metrica, pontos) => breakdown.push({ metrica, label: gddLabel(metrica), pontos });

  // +20 queixa principal identificada (com duração)
  let queixa = 0;
  if (identified.has('localizacao')) queixa += 10;
  if (identified.has('duracao')) queixa += 10;
  add('queixa_principal', queixa);

  // +20 sinais de alarme investigados (contraindicações/medicamentos/alergias)
  let marcacoesIncorretas = [];
  if (caso.id === 'carla_dengue') {
    const signs = knowledge.warningSignsAsked || new Set();
    const selecionados = new Set(decisao.redFlags || []);
    const flagsIncorretas = caso.fatos.filter((fact) => fact.redFlag && knowledge.revealed.has(fact.tag)
      && selecionados.has(fact.tag) !== Boolean(fact.valor));
    const pontosBase = Math.min(4, signs.size) * 3
      + (asked.includes('medicamentos') ? 4 : 0)
      + (asked.includes('alergias') ? 4 : 0);
    add('sinais_alarme', Math.max(0, pontosBase - flagsIncorretas.length * 3));
    marcacoesIncorretas = flagsIncorretas.map((fact) => fact.rotulo);
  } else {
    const alarmeDominios = [...new Set([...(caso.redFlagDominios || []), 'medicamentos', 'alergias'])];
    const investigados = alarmeDominios.filter((d) => asked.includes(d)).length;
    add('sinais_alarme', Math.round(20 * investigados / Math.max(1, alarmeDominios.length)));
  }

  // +10 pela decisão correta, independentemente de consultar o computador.
  const condutaCorreta = conduta === 30 && !dispensouContraindicado(caso, decisao);
  add('conduta_correta', condutaCorreta ? 10 : 0);

  // +20 teste rápido executado quando indicado
  const testeIndicado = Boolean(caso.testeRapido?.indicado);
  const testeExecutado = Boolean(decisao.testeRapido?.executado);
  // Não testar é a ação correta quando o caso não indica TLAC. O item vale
  // a pontuação cheia tanto para executar um teste indicado quanto para
  // respeitar a ausência de indicação.
  add('teste_rapido', testeIndicado === testeExecutado ? 20 : 0);

  // +30 DSF com conduta correta (casos novos: texto da DSF; legados: conduta no gabarito)
  const dsfOk = caso.dsf
    ? dsfCorreta(caso, decisao.dsf, decisao.conduta)
    : decisao.conduta === gab.tipo;
  const dsfEmitida = Boolean(caso.dsf && typeof decisao.dsf === 'string' && decisao.dsf.trim()
    && decisao.conduta === caso.condutaGabarito?.tipo);
  add('dsf', dsfOk ? 30 : dsfEmitida ? 10 : 0);

  // Erros críticos permanecem no relatório, mas a nota soma somente os
  // objetivos cumpridos. A falta de teste/DSF já deixa seus itens em zero.
  const reprovado = dispensouContraindicado(caso, decisao);
  const testePendente = testeIndicado && !testeExecutado;
  const arboviroseNaoEncaminhada = ehArbovirose(caso) && decisao.conduta !== 'encaminhar';
  const orientacaoInadequada = quadroAutolimitado(caso)
    && (decisao.conduta === 'vender' || decisao.conduta === 'encaminhar');
  const bruto = breakdown.reduce((s, m) => s + m.pontos, 0);
  const total = Math.max(0, Math.min(100, bruto));

  return {
    total, breakdown, reprovado,
    testeRapidoPerdido: testePendente,
    arboviroseNaoEncaminhada,
    orientacaoInadequada,
    dsfOk, condutaCorreta, consultaBulario: Boolean(decisao.consultaBulario),
    // legados (compatibilidade com debrief/preceptor já existentes)
    anamnese, redflags, risco, conduta, comunicacao,
    missedDomains, missedRed, criticals, reveladasRF,
    marcacoesIncorretas,
  };
}

// Estrelas 1–3 por caso, baseadas na nota (GDD: ≥80 / ≥60 / >0).
export function starsForScore(score) {
  if (score >= 80) return 3;
  if (score >= 60) return 2;
  if (score > 0) return 1;
  return 0;
}
