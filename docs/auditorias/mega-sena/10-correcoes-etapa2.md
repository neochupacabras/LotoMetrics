# 10 — Correções da Etapa 2 (cálculos)

12/11/2026, branch `fix/mega-sena-calculos` (a partir de
`fix/mega-sena-textos`). Etapa 2 do `07-plano-de-correcao.md`. Como pedia o
plano, cada correção vale para todas as loterias a partir das regras, sem um
novo caso especial para a Mega-Sena.

## O que mudou

| Item | Problema | Antes | Depois | Prova |
|---|---|---|---|---|
| 2.1 | MS-02 | Soma do Analisador exibida como "% das combinações" a partir da "centralidade" (soma 183 → 99,0%); só a Lotofácil tinha o cálculo exato | % exato das combinações com soma na mesma faixa, para todas as loterias. A largura da faixa acompanha a dispersão (`larguraFaixaSoma`: 10 na Lotofácil, 20 na Mega-Sena, 25 na Quina, 50 na Lotomania). Com 10 fixo, a faixa mais comum da Mega-Sena (9,55%) sairia "Incomum"; com 20 ela tem 18,8% e sai "Comum" | `it.fails` → `it` em `analisador.test.ts`; a faixa mais comum fica entre 16% e 23% em todas as loterias (`lib/analisador.test.ts`) |
| 2.2 | MS-01, MS-22, MS-41 | Tabelas digitadas: moldura da Mega-Sena com as pontas erradas, maior sequência mal arredondada; nas outras 7 loterias, tabelas por amostragem **em fração**, e todo jogo saía "Raro" | Todas as distribuições calculadas: hipergeométrica (pares, primos, Fibonacci, múltiplos de 3, moldura), contagem exata da maior sequência e da soma, por loteria, guardadas em cache (~70 ms para as 9) | Percentil e maior sequência iguais à enumeração das 50.063.860 combinações (erro ≤ 1e-9); maior sequência igual à força bruta num caso pequeno; jogo típico da Quina: 0 → 7 de 7 |
| 2.3 | MS-03 | R$ 6,00 em todos os concursos desde 1996 | `ERAS_PRECO.megasena`: R$ 2,50 (teto, 1996 a 23/05/2015), R$ 3,50 a partir do concurso 1708, R$ 4,50 do 2207, R$ 5,00 do 2588, R$ 6,00 do 2886 (notícias; o concurso é o primeiro sorteado depois do reajuste). A página do simulador avisa do teto antes de 2015 | Fronteiras de cada era testadas; o teste da Lotofácil que usava a Mega-Sena como "loteria sem tabela" passou a usar a Quina |
| 2.4 | MS-13 | "~43% para qualquer combinação" | `lib/simulador-referencia.ts`: média exata de todas as combinações no mesmo período e com o mesmo preço; o cartão "Retorno" e o texto dizem se o jogo ficou acima, na média ou abaixo dela. Vale para as 9 loterias (Dupla Sena com os 2 sorteios, Lotomania com a faixa de 0, +Milionária com os trevos, Super Sete por coluna) | Fórmula = média por força bruta via `pontuarDraw`; com os dados de produção: 16,8% (histórico completo, preço da época), 19,3% (desde 1708), 18,1% (desde 2588) e 9,5% com R$ 6 fixo — os mesmos números do `sim.mjs` da auditoria |
| 2.5 | MS-16, MS-07 | Gerador e Probabilidades: padrão + 5 (Mega-Sena até 11); calculadora: até 60 | `DEZENAS_APOSTA_MAX` / `maxDezenasAposta` em `lib/format.ts` (Mega-Sena 20, Lotofácil 20, Quina 15, Dia de Sorte 15, Dupla Sena 15, +Milionária 12, Lotomania 50, Timemania 10) usados nas três telas | Testes; o gerador produz jogo válido de 20 dezenas; tela de Probabilidades com máximo 20 |
| 2.6 | MS-04, MS-11 | Relatórios PDF com R$ 5,00 / R$ 3,00; preço da Mega-Sena em 4 lugares; `percFaixa1` sem uso (35,65%) | Relatórios, `PRECO_APOSTA_SIMPLES` e calculadora de valor esperado leem `precoAtual`; `percFaixa1` removido | Testes |
| 2.7 | MS-19, MS-36 | Faixa de soma do gerador = mín. a máx. das 3 maiores faixas (podia incluir uma faixa fora delas); histograma pulava as faixas vazias | `lib/soma-faixas.ts`: faixa cresce só para vizinhas mais frequentes; histograma com as faixas vazias (300–309 e 320–329 aparecem com 0) | Testes |

## Telas conferidas no servidor local (banco local até o concurso 3021)

- `/megasena/analisador`: jogo 05-18-27-33-41-52 → soma 176 "Comum",
  18,1% (faixa 160–179), 7 de 7.
- `/quina/analisador`: 10-25-33-47-62 → 7 de 7 (antes 0 de 7, tudo "Raro").
- `/megasena/probabilidades`: campo de dezenas de 6 a 20.
- `/megasena/tabelas/soma`: 300–309 e 320–329 com 0.
- `/megasena/simulador`: "Retorno 0,0% · média de todos os jogos: 15,8%"
  (100 concursos gratuitos).

## Pendências e limites

- **Preços antes de 2015** (Etapa 0.2): seguem como teto de R$ 2,50; trocar
  pelas eras oficiais quando a fonte aparecer.
- **Super Sete no Analisador**: o cálculo trata os 7 números como 7 dígitos
  distintos de 0 a 9 (como fazia a amostragem antiga), mas na Super Sete cada
  coluna é independente e pode repetir dígito. Fica para a auditoria da
  Super Sete.
- **Máximo de dezenas das outras loterias**: valores das regras publicadas;
  reconferir na auditoria de cada uma. Lotomania e Timemania ainda mostram o
  mínimo errado em Gerador e Probabilidades (usa as sorteadas, 20 e 7, e não
  as apostadas, 50 e 10) — fora do escopo.
- Os rótulos do Analisador mudam em todas as loterias (agora corretos): vale
  avisar quem acompanha a ferramenta.
