# FC-111 · Bento.docx e pontuação · 30/11/2026

Fonte recebida: `Bento.docx`, SHA-256 `463c81bad01b71dd27dfef4492fbbc04ec3861810bc4d4adb8e0bcb4bb1a2ed7`. O documento contém cinco imagens; a imagem da fala mostra o erro “estômato”, a do TLAC mostra quatro passos clicáveis e a da DSF mostra dois nomes para a paciente.

## Alterações publicadas

Deploy de produção Vercel `dpl_FwDxnrHk4S5qwDhCcve9bgLAzRHi` (READY), alias [`https://gamefarma.vercel.app`](https://gamefarma.vercel.app). A URL estável de produção está ativa. As URLs de deployment individual têm Vercel Authentication habilitado; verificações foram executadas pelo CLI autenticado.

`/healthz` retornou `{"status":"ok"}` e `/readyz` retornou `{"status":"ready"}`. HTML servido SHA-256 `badb166854e980619819f783ea8a835b98e887ae9efb1a4e83020226e1a8d876`, referindo `assets/index-Br3qkpoc.js` e `assets/index-PUraO9nq.css`. O JS de produção servido contém as mensagens atualizadas PT/EN sobre o resultado disponível no computador e tópicos opcionais.

## Alterações

- TLAC executa o procedimento em um clique e mantém os quatro passos como orientação. A mensagem após a execução informa que o resultado está no computador. Texto e botão foram ampliados.
- Mariana usa um só nome visível na DSF. A data usa o calendário local do navegador.
- Antes do teste, o computador não exibe resultado nem a indicação específica do NS1. Depois do teste, mostra NS1 positivo. O paciente/LLM continua sem acesso ao resultado e não o anuncia.
- “Estômato” é corrigido na resposta gerada. A cobertura e a nota reconhecem dados comunicados pela paciente; os quatro sinais de alarme continuam exigindo perguntas específicas. Pendências do checklist são apresentadas como tópicos opcionais.
- A nota soma os cinco itens cumpridos (máximo 100), sem linhas negativas. O teste omitido deixa seu item em zero. Erros críticos permanecem no texto do relatório. A DSF concisa com avaliação, recusa e encaminhamento pode receber crédito integral. A consequência do caso não afirma que etapas omitidas foram cumpridas.
- A abertura de Referências passou nas duas URLs públicas (`https://gamefarma.vercel.app/` e `https://francoscorporation.ddns.net/game/ufggame/`) em PT/EN, desktop 1280×800 e celular 390×844, inclusive após retornar do menu, sem pageerror, console error ou resposta HTTP 4xx/5xx. A falha relatada não se reproduziu nesse percurso.

## Verificações

- `CAST_PROVENANCE_MODE=checkout npm run verify`: PASS, incluindo build Docker/Vercel e pacote clínico sincronizado.
- `node scripts/qa_tlac_result.mjs` contra preview local: PASS funcional; o preview sem backend retorna 502 em `/api/llm/primary/models` e 404 em `/v1/audio/speech`, identificados e separados de falhas do TLAC.
- `node scripts/test_fact_gate_scoring.mjs`: PASS para nota 0, parcial e 100, falha crítica sem pontuação negativa, fala da paciente e sinais de alarme.
- `node scripts/test_roadmap_catalog.mjs`: PASS após sincronizar `plan.md` e `resumo.md`.
- `SMOKE_URL=http://127.0.0.1:4173/ npm run qa:flow:matrix`: PASS 4/4 em PT/EN × desktop 1280×800/celular 390×844. Conferiu resultado oculto antes do teste, disponível no computador depois, DSF com Mariana, salvamento, nota parcial e explicação de marcação incorreta.
- Capturas do TLAC em 390×844: [`tlac-mobile-before.png`](bento-pontuacao-20261130/tlac-mobile-before.png) e [`tlac-mobile-after.png`](bento-pontuacao-20261130/tlac-mobile-after.png). Resultado em fonte de 16 px, completamente visível; cartão de 541 px sem rolagem interna (`scrollHeight = clientHeight`).

Hash do `dist/index.html` do build final: `42cab82b516028e1abdc604f31e4bdb0b938fab7cd6ca8cbf10217f0629cb369`. Pacote clínico: `docs/pacote-revisao-clinica.json`, SHA-256 `dc02a1bd149e1634c78b5dc06ff943e72fa1622d57e58dfacfdea493bb4765fb`. Captura final do TLAC: SHA-256 `4ba8981f5e3ebb1ef9f16864cf1ee2251692155c995c761490a277ed6c96bc4b`.

O pedido novo de NS1 positivo substitui o resultado neutro usado na entrega de 22/11. O usuário definiu que a revisão clínica será realizada durante o teste do jogo.

## Gates pendentes

- Deploy de produção concluído; revisão do conteúdo ocorrerá no jogo.
