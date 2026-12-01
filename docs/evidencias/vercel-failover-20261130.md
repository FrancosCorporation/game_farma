# Evidências FC-110 — failover Vercel (30/11/2026)

## Release e roteamento

- Base: checkout `Version-1.1`, pacote `1.3.0`, com FC-107/FC-108/FC-109 preservados.
- Projeto Vercel: `francoscorporations-projects/game_farma`.
- Production final: `dpl_ATVZSq9gxbthvT1x4qHSHsYdKzKv`, estado `READY`.
- Primário Docker final: `game_farma:release-vercel-failover-union-20261130-r2`, imagem `sha256:a2730b8b648a7108192d6a87e3647c1a55a04ef554ad1d032760608f2c598c7d`, container `healthy`.
- Alias público: `https://gamefarma.vercel.app`.
- URL existente validada: `https://francoscorporation.ddns.net/game/ufggame/`.
- O DNS No-IP permaneceu em `45.226.40.244`; não houve troca de registro DNS.
- O container antigo permaneceu parado intencionalmente durante o primeiro teste. Depois da união dos assets, o primário foi republicado e submetido a parada/restauração controlada, terminando `healthy`.
- Caddy anterior: SHA-256 `7b702d993ca732c4ac006d1c93201b44d6a16b041163f139a1b6bf9a30f59a56`.
- Caddy com failover: SHA-256 `204602c144130b55ccfe5534cdeb65f6b7866469ed8065007999dd89bced7282`.
- A rota mantém `game_farma:4174` como primário e `gamefarma.vercel.app:443` como secundário. `lb_policy first`, healthcheck `/healthz`, retry de conexão e `tls_except_ports 4174` implementam a contingência sem alterar os demais sites do domínio.

## Segredos e configuração

`NVIDIA_API_KEY` foi lida da configuração de credenciais NVIDIA do servidor OpenCode e gravada diretamente como segredo Vercel para Production/Preview, sem aparecer em logs, bundle, documentação ou navegador. O modelo usado pelo jogo é `nvidia/nemotron-3.5-lightning-30b-a3b`.

Também foram configurados `LLAMA_BASE_URL=http://127.0.0.1:1/v1` para indisponibilidade rápida do primário e `VITE_DISABLE_TTS_API=1` para clipes locais/voz nativa do navegador. O endpoint TTS do Docker não foi substituído por um serviço externo.

## RED e correções do adaptador

1. O primeiro teste do adaptador falhou por ausência das funções Vercel. Foram acrescentados o handler reutilizado e os testes de contrato.
2. O primeiro build remoto falhou porque `.dockerignore` não faz parte do upload Vercel. `test_build_public_assets.mjs` passou a validar `.vercelignore` quando `VERCEL=1`.
3. Um preview real mostrou que a função catch-all não roteava os endpoints multinível fora do Next.js. Foi substituída por funções explícitas para LLM, casos e healthchecks; `/cases/next` recebeu rewrite próprio.
4. O QA de navegador identificou 404 em `/v1/audio/speech`. A flag de build desativa somente essa API na Vercel e conserva asset de voz + fallback nativo.
5. A rota candidata retornou 403 no callback porque a Vercel substitui `X-Forwarded-Host`. `X-Farma-Original-Host` passou a preservar a origem pública através dos dois proxies; a guarda contra origem inválida continua testada.
6. O primeiro QA do Docker restaurado encontrou a voz em `/v1/audio/speech` na raiz, gerando 502 fora do prefixo do jogo. A URL padrão passou a ser resolvida relativamente ao bundle: `/v1` na raiz e `/game/ufggame/v1` no subcaminho.

## Resultados finais

- `node scripts/test_vercel_adapter.mjs`: PASS; import sem abrir porta standalone, rotas explícitas, health/readiness, primário indisponível, aliases de caso, falha fechada sem chave, origem pública encaminhada e rejeição de origem inválida.
- `npm run qa:http-server`: PASS; comportamento standalone preservado.
- `npm run check`: PASS, 271 arquivos.
- `VERCEL=1 VITE_DISABLE_TTS_API=1 npm run build`: PASS; 21 modelos de runtime/revisão e hashes dos 14 pacientes conferidos.
- Preview `dpl_3vc561sS1dBaTEPTuUzEUrMh8Jnz`: página, health/readiness, primário, `/api/case/next` e `/cases/next` HTTP 200.
- Callback automatizado no preview e em Production: SSE concluído com texto exato `CALLBACK_VERCEL_OK`.
- Candidato Caddy isolado, com o primário local parado: página/health HTTP 200 e callback NVIDIA exato.
- URL pública existente: página e health/readiness HTTP 200; callback NVIDIA exato.
- `QA_NVIDIA_URL=https://francoscorporation.ddns.net/game/ufggame/api/llm/fallback node scripts/qa_nvidia_fallback.mjs`: PASS em 3.467 ms; resposta nova e natural da Mariana, sem identificar assistente nem repetir a fala pronta. SHA-256 da resposta: `df49377a5427fce5615e12824a4126a5ffca1c5893db9aa6462e590d930ec70e`.
- QA Chromium no endereço existente: desktop 1280×800 e celular 390×844 PASS; capa, cena, chegada em ANAMNESE, HUD, chat, bulário, touch e console limpo. Evidência estruturada: `.planning/2026-10-12-melhoria-integral/implementation/20261018_fc027_runtime_qa/qa_boot.json`.
- Smoke F2/F3/F4 no endereço existente: TODAS AS VERIFICAÇÕES OK; bulário, TLAC neutro, DSF salva, sinais de alarme sem antecipação e relatório final.
- `CAST_PROVENANCE_MODE=checkout npm run verify`: PASS integral com o empacotador de release, incluindo contratos, regressões, proveniência no modo checkout e build duplo.
- União de assets: 15 arquivos JS/CSS presentes e íntegros nos dois upstreams; 30/30 checks SHA-256/HTTP 200 contra Vercel e domínio servido pelo Docker.
- Transição real com cache desabilitado: HTML do Docker → primário parado → 15/15 assets pela Vercel; HTML da Vercel → primário restaurado → 15/15 assets pelo Docker. Nenhum 404; container final `healthy`.
- Callback NVIDIA no primário Docker republicado: HTTP 200 e SSE concluído com `CALLBACK_VERCEL_OK`.
- Voz no primário Docker: `POST /game/ufggame/v1/audio/speech` HTTP 200, `audio/mpeg`, 11.232 bytes; o arquivo foi identificado como MPEG ADTS Layer III.
- QA boot após a correção da voz e a união final: desktop e celular PASS no domínio, chegada em ANAMNESE, chat, bulário, touch e console limpo.
- `scripts/build_release.mjs` está explicitamente fora da regra de ignore `scripts/build_*.mjs` e aparece como arquivo novo rastreável pelo Git.

## Revisão independente

O revisor aprovou FC-110 como concluído após conferir a exceção de versionamento do empacotador, a URL relativa de voz, os 15 assets, as transições, os hashes e o QA final. Não apontou bloqueador restante nem indicou novo deploy.

## Limite operacional

O primário local já foi republicado com o suporte de `X-Farma-Original-Host` e a união de assets. `public/assets/` é uma pasta gerada de artefatos de release; ela conserva os hashes necessários para que os dois índices (Docker e Vercel) e os índices da release anterior funcionem durante a transição.

O rate limit LLM em memória é por instância serverless, não global. Antes de maior tráfego, configurar Vercel WAF/rate limiting e limites de gasto do provedor. O aceite visual em aparelho físico e a revisão clínica ampla continuam fora do escopo desta entrega.
