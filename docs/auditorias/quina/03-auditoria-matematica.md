# 03 — Auditoria matemática da Quina

Fase 2 · 22/12/2026 · `origin/main` em `a6cf1cc`

Cada cálculo foi comparado com uma referência independente, construída a
partir das regras (ficha `01`). Onde o site tem código próprio, ele foi
executado com os parâmetros da Quina. Nada foi alterado no código nem no banco.

## Como reproduzir

Rodar dentro de `evidencias/fase2/`. Os `.ts` rodam com
`node --import ./ts-loader.mjs arquivo.ts`; as saídas estão em `saida-*.txt`.

| Script | O que faz |
|---|---|
| `export.sql`, `fns.sql` | Exportam (só SELECT) os 7.192 concursos e as funções SQL para `qn_raw.json` e `qn_fns.json`, que não vão para o git |
| `defs.mjs` | Compara as funções SQL de produção com `supabase/schema.sql` |
| `hist.mjs`, `uniform.mjs` | Refazem as estatísticas; testam uniformidade e ciclo |
| `prob-fech.ts` | 44 probabilidades contra a Caixa; 36 planos de fechamento |
| `equi.ts` | Enumera as 24.040.016 combinações: Analisador, Equilíbrio, Destaques |
| `ger.ts` | Gerador e Data da sorte |
| `sim.ts` | Retorno do simulador, duque antes de existir, pontuação |
| `proj.ts` | Projeção testada em 3.107 concursos |
| `acum.mjs`, `resumo.ts` | Acúmulos, recordes e texto automático do concurso |
| `markov.mjs`, `markov-fn.sql` | Transições e chance do maior atraso |

## Resumo

| # | Ferramenta | Status | Problemas |
|---|---|---|---|
| 1 | Probabilidades por faixa | APROVADO | — |
| 2 | Projeção de acúmulo | REPROVADO | QN-03, QN-14, QN-16 |
| 3 | Tabelas estatísticas e heatmap | APROVADO | — |
| 4 | Ciclo das dezenas | APROVADO | — |
| 5 | Analisador | APROVADO | — |
| 6 | Equilíbrio | APROVADO | — |
| 7 | Destaques | APROVADO | — |
| 8 | Gerador | APROVADO | — |
| 9 | Data da sorte | APROVADO | — |
| 10 | Fechamentos | APROVADO COM RESSALVAS | QN-15 |
| 11 | Bolão: tabela de planos | APROVADO | — |
| 12 | Simulador histórico | REPROVADO | QN-02, QN-04 |
| 13 | Conferidor | REPROVADO | QN-04, QN-02 |
| 14 | Acúmulos e texto do concurso | APROVADO COM RESSALVAS | QN-13 |
| 15 | Calculadora de probabilidade | APROVADO COM RESSALVAS | QN-18 |
| 16 | Calculadora de aposta múltipla | APROVADO (leitura) | — |
| 17 | Calculadoras de imposto e rendimento | REPROVADO | QN-01 (Fase 1) |
| 18 | Transições (Markov) | NÃO SE APLICA: fora do ar | QN-17 |
| 19 | Inéditas e carteira | SEM ERRO NA LEITURA | — |

"Leitura" indica que o código foi lido, mas não executado contra referência.

## 1. Probabilidades

- P(k) = C(5,k)·C(75,b−k)/C(80,b), para apostas de 5 a 15 números.
- As 44 células coincidem com a conta exata. As probabilidades somam 1.
- 40 são idênticas à tabela da Caixa. Nas outras 4, a Caixa trunca e o site
  arredonda (ex.: quadra 64.106,71 → Caixa 64.106, site 64.107). Não é erro.

## 2. Projeção de acúmulo

Previsão um concurso à frente, com os dados disponíveis na véspera, do 4086 ao
7192. A arrecadação antiga foi convertida em apostas ao preço de cada época.

| Grupo | Concursos | Chance prevista | Teve ganhador |
|---|---|---|---|
| Regulares | 3.083 | 17,8% | 16,9% (± 0,7) |
| — final 5 | 149 | 15,2% | 22,1% (± 3,4) |
| São João e Quina Friday | 12 | 17,6% | 91,7% (11 de 12) |
| Seguinte a um especial | 12 | 92,9% | 16,7% (2 de 12) |

- **No dia comum funciona.** O volume previsto erra 6% na mediana. Um modelo
  calibrado só para medir quase não melhora (Brier 0,1113 contra 0,1116 em 487
  concursos separados para teste). Não é preciso calibrar os regulares.
- **No especial e no seguinte, falha.** São João de 2026: previstos 4,8 milhões
  de apostas e 18%; reais 148,5 milhões. No concurso seguinte: 92,4% previstos,
  com 1,2 milhão de apostas reais.
- **No final 5**, o volume real fica 14% acima do previsto (mediana). A diferença
  de chance é de cerca de 2 desvios-padrão.
- **Sem arrecadação**, usa 40 milhões de base: hoje daria 93% em vez de 11%.
  Não foi medido com que frequência isso acontece.
- **Texto "cerca de 20% a cada acúmulo"**: o observado é +14% no primeiro e
  2,37 vezes o volume inicial no décimo; a regra dá 3,00.

## 3. Estatísticas históricas

- 21 de 21 estatísticas iguais à reconstrução. As 33 funções SQL de produção
  são idênticas às do `schema.sql`. Grade 8 × 10 correta.
- Uniformidade: qui-quadrado 101,4; valor-p 0,041 por simulação. Fica abaixo de
  5%, mas não de 1%, e nenhum bloco de 1.000 concursos se destaca. Não basta
  para apontar viés.
- **Maior atraso: 247 concursos, dezena 22 (entre 4737 e 4985).** Por acaso, um
  recorde desse tamanho aparece em cerca de 0,5% dos históricos simulados (14 de
  3.000). É raro, mas possível. A conta do site está certa; os resultados desse
  trecho **não foram conferidos com a Caixa**, pois a Fase 3 foi pulada.
- Ciclo: esperado exato 77,8 concursos; média observada 78,7 em 91 ciclos.

## 4. Analisador, Equilíbrio e Destaques

- Analisador: 411 valores comparados com a enumeração completa, diferença zero.
  A faixa de soma de 25 é adequada (a mais comum, 200–224, tem 18,75%).
- Equilíbrio (régua 80/65/50):

| | Típico | Equilibrado | Razoável | Atípico |
|---|---|---|---|---|
| Todas as combinações | 35,7% | 44,8% | 17,4% | 2,1% |
| Sorteios reais | 36,2% | 44,4% | 17,4% | 2,1% |

- Destaques marca 8,8% dos sorteios como incomuns; o esperado é 9,0%.
- As três correções compartilhadas valem para a Quina, sem ajuste.

## 5. Gerador e Data da sorte

- 300 mil jogos sem filtro: nenhum inválido, distribuição uniforme.
- 30 mil jogos com os filtros do modo simples: 97,6% atenderam a todos, e
  nenhum desses violou um filtro. Conflitos e pedidos impossíveis são avisados.
- Data da sorte: 32.873 datas, distribuição uniforme e resultado repetível.

## 6. Fechamentos e bolão

- 36 de 36 planos corretos: garantia confirmada em todos os subconjuntos, sem
  jogo repetido, total igual ao da tabela. O mais lento levou 0,2 s.
- Os planos têm de 1,00 a 1,36 vez o mínimo teórico.
- A tela arredonda a chance da condição para inteiro: com 17 dezenas e garantia
  de 2 pontos, mostra "1 em 3"; o certo é 1 em 3,5.

## 7. Simulador e Conferidor

Retorno médio exato de uma aposta de 5 números:

| Período | Site (R$ 3,00) | Preço da época |
|---|---|---|
| 2057 a 4084 | 8,1% | 28,9% |
| 4085 em diante | 13,4% | 19,4% |
| 2057 em diante | 11,3% | 21,4% |
| Últimos 100 (plano grátis) | 17,0% | 17,1% |

- Antes do 2057 o preço é desconhecido. Supondo R$ 0,50, o histórico inteiro
  iria de 8,9% para 21,0%.
- Os prêmios usados são os publicados pela Caixa, já líquidos de imposto (QN-01).
- **Duque antes de existir:** cada jogo tem em média 11,5 duques "acumulados" no
  simulador (3677–4084) e 114,7 listados como faixa premiada no Conferidor
  (1–4084). O Conferidor explica que "ninguém ganhou aquela faixa"; na verdade,
  a faixa não existia.
- Os prêmios somados pelo simulador e pela conferência coincidem em 150 jogos
  × 7.192 concursos.

## 8. Acúmulos e texto do concurso

- 2.654 séries refeitas; o recorde de 28 concursos sem ganhador está certo.
- O São João de 2019 (5002) não teve ganhador e não acumula, mas o site não
  fecha a série ali. O texto do 5003 diz "10ª vez seguida" (era a 1ª), e o do
  5007, "acumulado havia 13 concursos" (eram 4).

## Limites desta fase

- As telas não foram abertas (Fase 5). Testes automáticos: ver `05`, Fase 4.
- Histórico não conferido com a Caixa (Fase 3 pulada).
- Preços de 2009 a 2014 são, em parte, deduzidos da arrecadação (ficha 4.1).
