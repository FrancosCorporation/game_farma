# Continuidade do FarmaCheck

O catálogo ativo em `plan.md` contém 16 objetivos de game: P0=1, P1=11, P2=4, P3=0; 2 pendentes, 2 parciais, 0 bloqueios externos e 8 concluídos. Outros 4 estão em Planejado.

O catálogo ativo em `plan.md` contém 11 objetivos de game: P0=1, P1=8, P2=2, P3=0; 5 pendentes, 1 parcial, 0 bloqueios externos e 5 concluídos.

FC-111: correções de `Bento.docx` publicadas na Vercel em 01/12/2026 (`dpl_FwDxnrHk4S5qwDhCcve9bgLAzRHi`, READY). Revisão clínica será feita durante o teste no jogo. Evidências em `docs/evidencias/bento-pontuacao-20261130.md`.

O checkpoint e a ordem de execução estão em [plan.md](plan.md).

## Consolidado em 22/12/2026

Extraído dos documentos soltos do projeto; a origem está entre parênteses. Os originais estão em `.quarentena/2026-12-22/game_farma/` e no histórico do git. Datas e estados são os da época de cada documento.

- Blender MCP configurado no opencode via `uvx blender-mcp` (stdio); repo: https://github.com/ahujasid/blender-mcp (27.1k ⭐) (.opencode/MCP_SETUP.md)
- Unity MCP instalado via Unity Package Manager (Git URL: `https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main` ou OpenUPM); roda como servidor TCP na porta padrão dentro do Unity Editor (.opencode/MCP_SETUP.md)
- Deploy de produção Vercel `dpl_FwDxnrHk4S5qwDhCcve9bgLAzRHi` (READY), alias `https://gamefarma.vercel.app` ativo; `/healthz` retorna `{"status":"ok"}`, `/readyz` retorna `{"status":"ready"}` (docs/evidencias/bento-pontuacao-20261130.md)
- TLAC executa procedimento em um clique mantendo quatro passos como orientação; mensagem pós-execução informa resultado no computador; texto e botão ampliados (docs/evidencias/bento-pontuacao-20261130.md)
- Mariana usa um só nome visível na DSF; data usa calendário local do navegador (docs/evidencias/bento-pontuacao-20261130.md)
- Antes do teste, computador não exibe resultado nem indicação específica do NS1; depois mostra NS1 positivo; paciente/LLM continua sem acesso ao resultado (docs/evidencias/bento-pontuacao-20261130.md)
- "Estômato" corrigido na resposta gerada; cobertura e nota reconhecem dados comunicados pela paciente; quatro sinais de alarme exigem perguntas específicas; pendências do checklist como tópicos opcionais (docs/evidencias/bento-pontuacao-20261130.md)
- Nota soma cinco itens cumpridos (máximo 100), sem linhas negativas; teste omitido deixa item em zero; erros críticos permanecem no relatório; DSF concisa com avaliação, recusa e encaminhamento pode receber crédito integral (docs/evidencias/bento-pontuacao-20261130.md)
- Abertura de Referências passou em duas URLs públicas (`https://gamefarma.vercel.app/` e `https://francoscorporation.ddns.net/game/ufggame/`) em PT/EN, desktop 1280×800 e celular 390×844, sem pageerror, console error ou HTTP 4xx/5xx (docs/evidencias/bento-pontuacao-20261130.md)
- Pacote clínico: `docs/pacote-revisao-clinica.json`, SHA-256 `dc02a1bd149e1634c78b5dc06ff943e72fa1622d57e58dfacfdea493bb4765fb` (docs/evidencias/bento-pontuacao-20261130.md)
- Hash do `dist/index.html` do build final: `42cab82b516028e1abdc604f31e4bdb0b938fab7cd6ca8cbf10217f0629cb369` (docs/evidencias/bento-pontuacao-20261130.md)
- Correções de 22/11/2026: IA, DSF, pontuação, interface; verificação integral PASS (docs/evidencias/correcoes-jogo-20261122.md)
- Opções de sinais de alarme não antecipam "negado"; correção ocorre no relatório final; caso Mariana mantém NS1 sem positividade/negatividade clínica inventada (docs/evidencias/correcoes-jogo-20261122.md)
- Tela do teste mostra apenas que foi realizado; marcação incorreta desconta 3 pontos e só é explicada depois de confirmar conduta (docs/evidencias/correcoes-jogo-20261122.md)
- Imagem publicada: `game_farma:release-20261122-correcoes-final`, `sha256:0191a7bc55d9975a754848e9c5259c4da8595640c8093d7ad68310e8e8241b8a` (docs/evidencias/correcoes-jogo-20261122.md)
- URL pública: `https://francoscorporation.ddns.net/game/ufggame/` (docs/evidencias/correcoes-jogo-20261122.md)
- Release 1.3.0 com correção de fullscreen no menu para tablets; commit `f88204c`; imagem `game_farma:release-20261122-tablet-fullscreen-v130` (docs/evidencias/tablet-touch-qa-20261122.md)
- Botão de tela cheia aparece no menu em tablet touch 1280×800; tela cheia entra/sai mantendo botão acessível; direcional responde a toque mantido; retorno ao balcão funciona (docs/evidencias/tablet-touch-qa-20261122.md)
- Layout sem sobreposição em tablet paisagem 1024×768, celular retrato 390×844, celular paisagem 844×390 (docs/evidencias/tablet-touch-qa-20261122.md)
- FC-110 failover Vercel: projeto `francoscorporations-projects/game_farma`; production final `dpl_ATVZSq9gxbthvT1x4qHSHsYdKzKv` (READY); primário Docker `game_farma:release-vercel-failover-union-20261130-r2` (healthy) (docs/evidencias/vercel-failover-20261130.md)
- DNS No-IP em `45.226.40.244` sem troca de registro; container antigo parado intencionalmente durante primeiro teste (docs/evidencias/vercel-failover-20261130.md)
- Caddy com failover: rota mantém `game_farma:4174` como primário e `gamefarma.vercel.app:443` como secundário; `lb_policy first`, healthcheck `/healthz`, retry de conexão, `tls_except_ports 4174` (docs/evidencias/vercel-failover-20261130.md)
- `NVIDIA_API_KEY` gravada como segredo Vercel (Production/Preview); modelo `nvidia/nemotron-3.5-lightning-30b-a3b`; `LLAMA_BASE_URL=http://127.0.0.1:1/v1` para indisponibilidade rápida; `VITE_DISABLE_TTS_API=1` para clipes locais/voz nativa (docs/evidencias/vercel-failover-20261130.md)
- Rate limit LLM em memória por instância serverless, não global (docs/evidencias/vercel-failover-20261130.md)
- `public/assets/` é pasta gerada de artefatos de release; conserva hashes para dois índices (Docker e Vercel) e release anterior durante transição (docs/evidencias/vercel-failover-20261130.md)
- FarmaCheck: jogo educacional web 3D estilizado com 14 pacientes, atendentes planejados, cenário O0–O8, atendimento PT/EN, acessibilidade, voz/ditado com fallback, progressão consistente (docs/historico/plan-antes-da-auditoria-20261121.md)
- Escopo vigente (24/10/2026): jogo roda único caso jogável carla_dengue exibido como Mariana (Geovana de Souza Troian, 25 anos, técnica de enfermagem, plantão noturno, dengue/Sonrisal); 13 casos permanecem em CASES com modelos, vozes, hashes e evidências intactos (docs/historico/plan-antes-da-auditoria-20261121.md)
- Arquitetura: Three.js/DOM/Vite; cache LRU ≤2; repetição como treino; manifesto TTS; UI/serviços extraídos de Game; Game dono do estado efêmero e cleanup de bindings; progress mantém progressão; app.js compõe cena/avatares (docs/historico/plan-antes-da-auditoria-20261121.md)
- Regras determinísticas: IA opcional não controla fatos ocultos nem pontuação; fluxo funciona com IA desligada; ator recebe fatos do documento liberados pela anamnese; preceptor recebe referência completa após decisão (src/data/casoDocumento.js) (docs/historico/plan-antes-da-auditoria-20261121.md)
- Proveniência: 14 pacientes canônicos = 439 artefatos pipeline; 2 atendentes C5 = 14 evidências separadas; total 453 hashes no ledger; associação runtime em src/data/patientAssets.js (docs/historico/plan-antes-da-auditoria-20261121.md)
- Atendentes: candidatos v024/v004 carregam como personagens ambientais no runtime local; passaram matriz de cena desktop/mobile; permanecem fora dos 14 pacientes; aceite identidade/posição e correção visual hem do balcão ainda faltam (docs/historico/plan-antes-da-auditoria-20261121.md)
- Decisões de adiar (FC-033/042/043/044/045): save portável, novos gestos clínicos, interações imersivas, geração clínica/preceptor remoto, ferramentas alternativas — continuam visíveis no catálogo, não entram automaticamente nesta entrega (docs/historico/plan-antes-da-auditoria-20261121.md)
- Contratos finitos: FC-014–017 partir de stretchfix atuais, escolher hipótese diferente e exemplar representativo; registrar mecanismo esperado, região, fases, critério de ganho antes de editar; após duas variantes sem ganho visual mensurável, encerrar hipótese e mudar estratégia (docs/historico/plan-antes-da-auditoria-20261121.md)
- FC-022 concluído: bind() repetível sem listeners duplicados; unbind() limpa controles e teclado; teste focal e npm run verify passaram (docs/historico/plan-antes-da-auditoria-20261121.md)
- FC-034 concluído para 14 pacientes: coerência código/galeria/ledger, evidências tipadas, hashes verificados; atendentes ambientais registrados separadamente do roster clínico (docs/historico/plan-antes-da-auditoria-20261121.md)
- Catálogo ativo: 39 objetivos game (P0:0, P1:15, P2:18, P3:6); estados: Pendente:0, Parcial:7, Bloqueado externo:2, Concluído:30 (5 decisões de adiar, 10 conservam validação humana/aparelho real) (docs/historico/plan-antes-da-auditoria-20261121.md)
- Catálogo ativo com 39 objetivos do game: 30 concluídos, 7 parciais, 2 bloqueados externamente (docs/historico/plan-antes-da-auditoria-20261121.md)
- Arquitetura: Vite DEV para `qa:case-models` e `qa:avatar-cache`; build estático não expõe instrumentação; `qa:all` administra Vite para esses gates (docs/historico/plan-antes-da-auditoria-20261121.md)
- Pipeline de elenco automatizado: 14 casos com manifestos, hashes, proveniência (455/455 hashes, 14 gates Walk) e integração rastreável (docs/historico/plan-antes-da-auditoria-20261121.md)
- Presets de qualidade: Leve/Equilibrado/Alto, volume, narração, movimento reduzido persistidos; Leve limita render a 30 FPS/pixel ratio 1, sem sombras/pós-processamento (docs/historico/plan-antes-da-auditoria-20261121.md)
- Regras permanentes: não repetir suites caras sem mudança, falha ou evidência faltante; preservar PASS válido quando alteração não afeta contrato (docs/historico/plan-antes-da-auditoria-20261121.md)
- Cuidado com falso verde: `qa:all` pode retornar sucesso pulando browser quando servidor ausente; conferir lista de gates executados e SKIPs (docs/historico/plan-antes-da-auditoria-20261121.md)
- Decisões de escopo registradas: exportação/importação de progresso adiada (FC-033), novos gestos/clips clínicos adiados (FC-042), interações 3D de bancada adiadas (FC-043), geração clínica IA/preceptor remoto fora desta versão (FC-044), ferramentas/tutoriais alternativos adiados (FC-045) (docs/historico/plan-antes-da-auditoria-20261121.md)
- Critérios de encerramento: 14 pacientes com identidade/anatomia/roupa/Walk/Idle aceitos; 2 atendentes com papel/posição/modelos aceitos; cenário O0–O8 legível/funcional desktop/touch PT/EN; progressão, saves, conversa sem IA, IA opcional/fallback, TLAC, DSF, debrief passam; voz/ditado e desempenho com evidência real; revisão clínica identificada sem divergência; assets aprovados associados aos casos (docs/historico/plan-antes-da-auditoria-20261121.md)
- Checkpoint único de retomada mantido em vez de handovers contraditórios; histórico detalhado em `resumo.md` e pasta de evidências (docs/historico/plan-antes-da-auditoria-20261121.md)
- Deploy via `scripts/deploy.sh --apply`; Caddy encaminha `/game/ufggame/*` para porta 4174; configuração Caddy e DNS intactos (docs/historico/plan-antes-da-auditoria-20261121.md)
