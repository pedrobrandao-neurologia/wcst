# Changelog

## 2.0.0 — Refatoração científica (padrão Heaton 1993 / Kongs 2000)

Reescrita completa do `index.html` para elevar o instrumento ao padrão psicométrico atual,
preservando a arquitetura de **arquivo único**, **offline** e compatível com **GitHub Pages**.
Resumo das mudanças e o porquê de cada uma:

### Correções de paradigma
- **Cartas-estímulo canônicas corrigidas.** As cartas 3 e 4 tinham as cores trocadas (cruz **azul** /
  círculo **amarelo**). Agora seguem Heaton/Kongs: **3 = cruz amarela**, **4 = círculo azul**.
  *Por quê:* fidelidade ao baralho canônico — pré-requisito para comparabilidade.
- **Ordem de regras fixa** Cor → Forma → Número → Cor → Forma → Número (antes era aleatória).
  *Por quê:* a ordem canônica é parte do paradigma e necessária para a pontuação de perseveração.
- **Sem trials de treino** e **regra muda sem aviso** (mantidos/explicitados).

### Gerador de baralho (antes: `Math.random()` puro)
- Novo `buildDeck(seed)` com **PRNG determinístico (mulberry32)** e **sequência controlada**:
  proporção-alvo de ambíguas (~0,5), anti-clusterização, âncora inambígua após cada bloco, exclusão
  de cartas perfeitas. *Por quê:* a classificação ambíguo/inambíguo e a *sandwich rule* dependem de
  uma sequência controlada; cartas aleatórias inviabilizam a pontuação de Heaton e a reprodutibilidade.
- *Seed* exposto em todos os exports (rastreabilidade); parâmetros configuráveis (`numCards` 64/128,
  `categoryCriterion` 10/6, `ambiguousProportion`).

### Pontuação (antes: "casou com a regra anterior")
- Novo `scoreSession(trials)` **puro e auditável**, implementando **Heaton (1993)** com o procedimento
  **resposta-a-resposta de Berry & Miles (2024)**: *perseverated-to principle* (estabelecimento na 1ª
  categoria, herança na troca de categoria, mudança intra-categoria pela regra dos 3 erros inambíguos),
  classificação **ambíguo/inambíguo** e **sandwich rule**.
- **Perseverative Responses e Perseverative Errors reportados separadamente** (Miles et al., 2021);
  **NPE = erros − PE**. *Por quê:* recomendação central da literatura; a versão antiga só tinha um
  conceito ad-hoc de "erro perseverativo".

### Novas variáveis
- **CLR**, **Categorias completadas**, **Trials to Complete First Category**, **FMS**,
  **Learning to Learn** (≥3 categorias).
- **Cronométricas** com RT preciso (`performance.now()` do *onset* ao 1º toque): RT mediano
  acertos/erros, **custo de shift** (3 trials pós-shift), **post-error slowing**, RT pós-feedback negativo.
- **Modo pesquisa** (off por padrão): decomposição de erros (Barceló & Knight, 2002) e hooks para
  modelagem RL (Steinke et al., 2020).

### Qualidade de dados
- **Flags de validade:** RT < 200 ms e **sobreuso de categoria** (> média ± 3 DP) marcam a sessão como
  "potencialmente inválida".

### Exportação (antes: CSV mínimo)
- **CSV trial-a-trial** *long/tidy* com colunas estáveis e documentadas; **CSV de resumo** (uma linha
  por sessão, para `rbind`); **JSON hierárquico** com `config`+`seed`; **codebook** CSV separado;
  **laudo em PDF via impressão nativa** do navegador. Timestamps **ISO 8601**.

### Dependências e offline
- **Removido o jsPDF via CDN** (quebrava o offline e a regra de "sem dependências externas
  obrigatórias"). PDF agora usa **impressão nativa** + CSS `@media print`. O arquivo é 100%
  autocontido.

### UX e acessibilidade
- **Tela de configuração do examinador** (toque longo no título / `?examiner=1`), **recuperação de
  sessão** (`localStorage`), instruções com **leitura em voz alta** opcional.
- Feedback com **texto + ícone** (não apenas cor); contraste reforçado; alvos ≥ 44 px; foco visível;
  rótulos ARIA. **Aviso de discromatopsia** (cor é dimensão de classificação → não daltônico-seguro).
- **Aviso ético/legal** na tela inicial e no README ("inspirado no WCST", não diagnóstico, escores
  brutos sem T-scores).

### Testes e validação
- **Testes unitários** do escore embutidos (aba `?selftest=1`) e executáveis no Node
  (`tools/run-tests.mjs`), cobrindo PR/PE/NPE, sandwich rule, mudança de ptp, FMS, CLR e o gerador.
- **Validação cross-platform:** `buildDeck`/`scoreSession` idênticos no navegador e no Node para o
  mesmo *seed*/log (mesmos trials e escores em desktop e mobile).

## 1.0.0
- Versão inicial (64 trials, 3 dimensões, exportação PDF/CSV/JSON básica).
