# WCST-64 (inspirado) — Teste de Classificação de Cartas

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-2.0.0-green.svg)](#)
[![Single file](https://img.shields.io/badge/arquivo-único-success.svg)](#)
[![Offline](https://img.shields.io/badge/offline-ready-success.svg)](#)

Instrumento web autoaplicável de *card sorting* **inspirado no WCST-64** (Wisconsin Card Sorting
Test, versão curta de 64 cartas), com **paradigma e pontuação no padrão científico atual**
(Heaton et al., 1993; Kongs et al., 2000), **gerador de baralho reprodutível com *seed*** e
**pontuação automatizada auditável** (resposta-a-resposta, Berry & Miles, 2024), reportando
**Perseverative Responses e Perseverative Errors separadamente** (Miles et al., 2021).

Arquivo **único** (`index.html`, HTML5 + CSS + JS *vanilla*, sem dependências externas),
**mobile-first**, **offline-ready**, dados processados **localmente** (privacidade).

---

## ⚕️ Aviso ético/legal (leia antes de usar)

- **Inspirado no WCST**, para **pesquisa e educação**. **Não** reproduz o baralho proprietário da
  **PAR** nem suas normas. Os escores produzidos são **brutos**; **conversões normativas (T-scores)
  exigem o instrumento licenciado**.
- **Não é instrumento diagnóstico.** A interpretação exige profissional treinado, sempre com história
  clínica e demais testes.
- **Discromatopsia:** como **cor é uma dimensão de classificação**, o teste **não é seguro para
  daltônicos**. Recomenda-se **triagem de discromatopsia como critério de exclusão**.

---

## Índice

- [Paradigma](#paradigma)
- [Cartas-estímulo canônicas](#cartas-estímulo-canônicas)
- [Gerador de baralho com *seed*](#gerador-de-baralho-com-seed)
- [Método de pontuação (Heaton 1993 + sandwich rule)](#método-de-pontuação)
- [Variáveis calculadas (definições)](#variáveis-calculadas)
- [Modo pesquisa](#modo-pesquisa)
- [Flags de qualidade de dados](#flags-de-qualidade-de-dados)
- [Exportação de dados + codebook](#exportação-de-dados)
- [Uso e administração](#uso-e-administração)
- [Testes e validação](#testes-e-validação)
- [Limitações](#limitações)
- [Referências](#referências)
- [Licença](#licença)

---

## Paradigma

- **Baralho WCST-64 canônico** (primeiro baralho de 64 cartas), comparável à versão de 128
  (correlações ~0,7–0,9 entre subescores; Greve, 2001).
- **Critério de troca de regra:** **10 acertos consecutivos** (configurável; 6 para variante tipo
  Nelson).
- **Ordem fixa de regras:** **Cor → Forma → Número → Cor → Forma → Número** (Heaton et al., 1993).
- O participante **não é avisado** de que a regra muda. **Sem trials de treino.**
- **Feedback imediato** "Correto/Incorreto" com **texto + ícone** (não apenas cor).

## Cartas-estímulo canônicas

| Carta | Número | Forma     | Cor      |
|:-----:|:------:|-----------|----------|
| 1     | 1      | triângulo | vermelho |
| 2     | 2      | estrela   | verde    |
| 3     | 3      | cruz      | **amarelo** |
| 4     | 4      | círculo   | **azul**    |

> **Correção em relação à versão anterior:** as cores das cartas 3 e 4 estavam trocadas
> (cruz azul / círculo amarelo). Agora seguem o canônico: **3 = cruz amarela**, **4 = círculo azul**.

Dimensões: **Cor** = {vermelho, verde, amarelo, azul}; **Forma** = {triângulo, estrela, cruz,
círculo}; **Número** = {1, 2, 3, 4}.

## Gerador de baralho com *seed*

As cartas-resposta **não são aleatórias**. `buildDeck(config)` gera uma **sequência controlada e
reprodutível** com um PRNG determinístico (**mulberry32**): **mesmo *seed* + mesmos parâmetros ⇒
baralho idêntico** (verificado byte-a-byte entre desktop e mobile).

**Restrições estruturais (documentadas no código):**

- Cada carta-resposta casa com **exatamente uma** carta-estímulo por dimensão.
- **Ambiguidade (Heaton):** uma carta é **ambígua** sob a regra ativa se casa com a carta-estímulo
  **correta** em **mais de uma** dimensão; **inambígua** se casa em **apenas uma**.
- Excluem-se cartas "perfeitas" (idênticas a uma estímulo nas 3 dimensões).
- **Proporção-alvo de ambíguas ≈ 0,5** (configurável), com **anti-clusterização** (sem corridas
  longas do mesmo tipo) — garante oportunidades para a *sandwich rule* e para pontuar perseveração.
- A **1ª carta de cada bloco** de regra (cronograma canônico) é **inambígua**, para **ancorar a
  pontuação** logo após cada troca.
- O *seed* é exposto em todos os exports (rastreabilidade).

> A ambiguidade é, ao final, **pontuada dinamicamente** contra a regra **realizada** (que depende do
> desempenho), portanto é sempre correta independentemente de quando as trocas de fato ocorrem; o
> gerador apenas otimiza as propriedades estatísticas contra o cronograma canônico.

**Parâmetros configuráveis:** `numCards` (64 *default*; 128), `categoryCriterion` (10 *default*; 6),
`seed`, `ambiguousProportion`.

## Método de pontuação

Função **pura** `scoreSession(trials, config)` — sem DOM, determinística, auditável. Implementa
Heaton (1993) com o procedimento **resposta-a-resposta** de Berry & Miles (2024).

**Cada resposta é pontuada em três eixos** e gravada no log:
**Correto/Incorreto**, **Ambíguo/Inambíguo**, **Perseverativo/Não-perseverativo**.

**Princípio perseverado (*perseverated-to principle*, ptp):**

1. **1ª categoria:** estabelecido após a **primeira resposta inambígua incorreta** — o ptp passa a
   ser a dimensão a que essa resposta correspondeu (a resposta estabelecedora **não** é perseverativa).
2. **Após completar uma categoria** (10 acertos): a **regra correta anterior** torna-se o ptp da
   categoria seguinte.
3. **Dentro de uma categoria:** o ptp pode mudar após **3 erros inambíguos consecutivos** numa nova
   dimensão; o novo ptp vigora **a partir do 2º** desses erros (2º e 3º = primeiros PR do novo ptp).

**Perseverative Response (PR):** resposta (correta ou incorreta) que casa com o ptp vigente.
- **Inambígua** que casa com o ptp → perseverativa.
- **Ambígua** → **sandwich rule:** perseverativa **apenas** se ensanduichada entre **duas respostas
  inambíguas perseverativas** (anterior e posterior) e casando com o ptp vigente.

**Perseverative Error (PE):** PR que é também incorreta (todo PE é PR; nem todo PR é PE).
**Nonperseverative Error (NPE):** erros totais − PE.

Cada ramo lógico tem **comentário no código** mapeando para o manual (Heaton 1993) / Miles et al. (2021).

## Variáveis calculadas

**Acurácia / conceitualização**
- **Trials administrados** (64).
- **Total de respostas corretas** (nº e %).
- **Total de erros** e **% de erros**.
- **Conceptual Level Responses (CLR):** nº e % de respostas em **séries de ≥ 3 acertos consecutivos**.
- **Categorias completadas** (séries de 10 acertos).
- **Trials to Complete First Category** (nº de trials até a 1ª série de 10; vazio se não atingida).

**Perseveração / flexibilidade (reportadas separadamente)**
- **Perseverative Responses** (nº e %).
- **Perseverative Errors** (nº e %).
- **Nonperseverative Errors** (nº e %).

**Lapsos / aprendizado**
- **Failure to Maintain Set (FMS):** nº de vezes em que houve **≥ 5 acertos consecutivos seguidos de
  erro** antes de completar a categoria.
- **Learning to Learn:** variação média na taxa de erros entre categorias completadas sucessivas;
  computada apenas com **≥ 3 categorias** completadas (caso contrário, "não computável").

**Cronométricas** (RT em ms, de `performance.now()` no *onset* do estímulo ao 1º toque válido)
- **RT mediano**; **RT mediano em acertos vs. erros**.
- **Custo de shift:** RT médio nos **3 primeiros trials após troca de regra** vs. estado estável.
- **Post-error slowing:** RT após erro − RT após acerto.
- **RT após feedback negativo**.

## Modo pesquisa

Flag **desligada por padrão** (examinador). Quando ligada, adiciona:
- **Decomposição de erros** à la **Barceló & Knight (2002):** perseverativos vs. eficientes/exploratórios
  vs. aleatórios (heurística documentada).
- **Hooks de exportação para modelagem por *reinforcement learning*** (model-based + model-free;
  Steinke et al., 2020): por trial — dimensão(ões) escolhida(s), dimensão correta, flag de
  ambiguidade, feedback em *t* e *t−1*.

## Flags de qualidade de dados

Espelham critérios de exclusão da literatura; marcam a sessão como **"potencialmente inválida"**:
- **RT implausivelmente curtos** (`< 200 ms`).
- **Sobreuso de uma carta** (frequência de escolha **> média ± 3 DP** entre as 4 cartas) — sugere
  resposta *haphazard* (cf. Steinke et al., 2020).

## Exportação de dados

Otimizada para análise em **R**. Nomes de colunas **estáveis e documentados** (não quebram scripts).
Timestamps **ISO 8601**.

1. **CSV trial-a-trial** (formato *long*/tidy, uma linha por trial). Colunas:
   `session_id, seed, trial, rule_active, resp_color, resp_shape, resp_number, ambiguous,
   matches_color, matches_shape, matches_number, selected_card, chosen_dimension, correct,
   perseverated_to, perseverative_response, perseverative_error, error_type, run_correct, rt_ms,
   feedback_prev, timestamp_iso`.
2. **CSV de resumo** (uma linha por sessão; todas as variáveis agregadas + config), para `rbind`
   entre participantes.
3. **JSON completo** hierárquico: `testInfo`, `config` (com *seed* e parâmetros), `summary`, `trials[]`.
4. **PDF de laudo** via **impressão nativa do navegador** ("Imprimir / Salvar como PDF") — 100%
   offline, sem dependências. Deixa claro que escores são brutos e que T-scores exigem normas
   licenciadas.
5. **Codebook** (`wcst64_codebook.csv`): dicionário de variáveis (nível trial e summary).

Exemplo de leitura em R:

```r
trials  <- read.csv("wcst64_P001_seed12345_trials.csv")
summary <- read.csv("wcst64_P001_seed12345_summary.csv")
book    <- read.csv("wcst64_codebook.csv")
# empilhar vários participantes:
# all_summ <- do.call(rbind, lapply(arquivos, read.csv))
```

## Uso e administração

- **Iniciar:** abra `index.html` (ou hospede no GitHub Pages) e toque em **Iniciar**.
- **Tela do examinador** (oculta): **pressione e segure o título** por ~0,7 s, ou abra com
  **`?examiner=1`**. Permite definir **ID da sessão, *seed*, nº de cartas, critério de categoria,
  proporção de ambíguas e modo pesquisa**.
- **Parâmetros por URL** (rastreáveis): `?id=P001&seed=12345&n=64&criterion=10&research=1&ambig=0.5`.
- **Recuperação de sessão:** progresso é salvo em `localStorage`; se a aba fechar, a tela inicial
  oferece **recuperar a sessão anterior**.
- **Instruções:** leitura autônoma ou **em voz alta** (Web Speech API, quando disponível).
- **RT preciso:** *onset* registrado no render da carta-resposta; múltiplos toques bloqueados.

## Testes e validação

- **Testes unitários do escore** embutidos (mesmo código do app): abra **`?selftest=1`** para a aba
  oculta de testes, ou rode no Node:
  ```bash
  node tools/run-tests.mjs           # extrai o PURE-CORE do index.html e roda runUnitTests()
  ```
  Cobrem: categorias/CLR/trials-1ª-categoria; perseveração clássica pós-shift (PR/PE); NPE;
  mudança de ptp dentro da categoria (regra dos 3 erros); **sandwich rule**; FMS; determinismo do
  baralho; âncora inambígua + proporção de ambíguas.
- **Validação cross-platform:** `buildDeck` e `scoreSession` produzem resultados **idênticos** no
  navegador e no Node para o mesmo *seed*/log (mesmo baralho e mesmos escores em desktop e mobile).

## Limitações

1. **Não diagnóstico**; escores **brutos** (sem T-scores normativos).
2. Idade, escolaridade e QI afetam o desempenho.
3. Sensível a disfunções de várias regiões cerebrais (não específico do córtex pré-frontal).
4. **Não daltônico-seguro** (cor é dimensão de classificação).
5. *Learning to Learn* e a decomposição de erros (pesquisa) são **análogos computacionais
   transparentes**, não a rotina proprietária do manual licenciado.

## Referências

- Heaton RK, Chelune GJ, Talley JL, Kay GG, Curtiss G. *WCST Manual: Revised and Expanded.* PAR, 1993.
- Kongs SK, Thompson LL, Iverson GL, Heaton RK. *WCST-64 Card Version.* PAR, 2000.
- Greve KW. The WCST-64: a standardized short-form of the WCST. *Clin Neuropsychol.* 2001;15(2):228–234.
- Nelson HE. A modified card sorting test sensitive to frontal lobe defects. *Cortex.* 1976;12:313–324.
- Miles S, Howlett CA, Berryman C, et al. Considerations for using the WCST to assess cognitive
  flexibility. *Behav Res Methods.* 2021;53(5):2083–2091.
- Berry/Miles. An improved diagrammatic procedure for interpreting and scoring the WCST.
  *Behav Res Methods.* 2024.
- Barceló F, Knight RT. Both random and perseverative errors underlie WCST deficits in prefrontal
  patients. *Neuropsychologia.* 2002;40(3):349–356.
- Steinke A, Lange F, Kopp B. Parallel model-based and model-free reinforcement learning for card
  sorting performance. *Sci Rep.* 2020;10:15464.
- Nyhus E, Barceló F. The WCST and the cognitive assessment of prefrontal executive functions:
  a critical update. *Brain Cogn.* 2009;71(3):437–451.

## Licença

**MIT.** Para uso clínico: registro profissional apropriado, supervisão adequada, consentimento
informado e conformidade com regulamentações locais (CFP, APA, etc.).

Veja [CHANGELOG.md](CHANGELOG.md) para o resumo das mudanças desta refatoração.

---

**Versão:** 2.0.0 · **Status:** pesquisa/educação · escores brutos (sem normas proprietárias).
