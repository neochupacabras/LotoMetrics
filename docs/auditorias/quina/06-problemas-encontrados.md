# 06 — Problemas encontrados na Quina

Fases 1, 2, 4 e 5 · 22/12/2026. A Fase 5 trouxe QN-19 a QN-27; os testes de
QN-01 a QN-18 estão em `05-testes-evidencias.md`. Gravidades finais, revistas na
Fase 6; plano em `07`.
"Comprovado" tem demonstração nos dados ou na regra oficial.

| ID | Gravidade | Resumo | Situação |
|---|---|---|---|
| QN-01 | **Crítico** (corrigido e publicado, `09`) | Imposto: site trata prêmio líquido como bruto e tributa só o excedente | Comprovado (compartilhado) |
| QN-02 | Alto (corrigido, `12`) | Simulador cobra R$ 3,00 em todo o histórico | Comprovado e medido |
| QN-03 | Alto | Projeção falha no São João, na Quina Friday e no concurso seguinte | Comprovado e medido |
| QN-04 | Médio (corrigido, `12`) | Duque contado antes de existir, no simulador e no Conferidor | Comprovado e medido |
| QN-05 | Alto (corrigido e publicado, `10`) | Artigos dizem que a Quina acumula pouco | Comprovado |
| QN-06 | Médio (corrigido e publicado, `10`) | Dias, horário e número de sorteios errados nos textos | Comprovado |
| QN-07 | Baixo (corrigido e publicado, `10`) | Quadra "1 em 65.000" e duque "1 em 37" | Comprovado |
| QN-08 | Baixo (corrigido e publicado, `10`) | Total de concursos desatualizado | Comprovado |
| QN-09 | Médio (corrigido e publicado, `10`) | Duque chamado de faixa mais acessível de todas as loterias | Comprovado |
| QN-10 | Informativo | Relatório PDF não cobre a Quina; preços fixos antigos | Comprovado |
| QN-11 | Informativo | Conferidor e simulador só aceitam 5 dezenas | Limitação |
| QN-12 | Baixo (corrigido e publicado, `11`) | Textos dizem 43,79%; o repasse é de 41,68% desde 13/12/2026 | Comprovado (compartilhado) |
| QN-13 | Baixo (corrigido, `12`) | Série de acúmulo não fecha em especial sem ganhador | Comprovado |
| QN-14 | Baixo | Texto "vendas crescem cerca de 20%" não vale para a Quina | Comprovado |
| QN-15 | Baixo (corrigido e publicado, `11`) | Chance do fechamento arredondada para inteiro | Comprovado |
| QN-16 | Baixo | "Mínimo garantido" maior que o prêmio estimado | Comprovado nos dados |
| QN-17 | Informativo | Transições (Markov): código sem uso e sem função no banco | Comprovado |
| QN-18 | Informativo (corrigido, `12`) | Total de combinações impreciso com 15 números | Comprovado |
| QN-19 | Médio (corrigido e publicado, `11`) | Página antiga diz "maior prêmio da história" quando já não é | Comprovado (compartilhado) |
| QN-20 | Baixo (corrigido e publicado, `11`) | "Teve ganhador" em concurso especial sem ganhador | Comprovado (compartilhado) |
| QN-21 | Baixo (corrigido e publicado, `11`) | Simulador diz "desde sempre" ao mostrar 100 concursos | Comprovado (compartilhado) |
| QN-22 | Médio (corrigido e publicado, `10`) | Título de artigo diz que a Quina é mais difícil que a Mega-Sena | Comprovado |
| QN-23 | Baixo (corrigido e publicado, `11`) | Acúmulos conta como acúmulo o concurso que teve ganhador logo de cara | Comprovado (compartilhado) |
| QN-24 | Baixo (corrigido e publicado, `11`) | Dado ausente aparece como R$ 0,00 | Comprovado |
| QN-25 | Baixo (corrigido e publicado, `11`) | Analisador e Equilíbrio dão vereditos opostos; legenda errada | Comprovado (compartilhado) |
| QN-26 | Baixo (corrigido e publicado, `11`) | Calculadora: "aumenta proporcionalmente a chance de cada faixa" | Comprovado (compartilhado) |
| QN-27 | Baixo (corrigido e publicado, `11`) | Formatação: ponto decimal, plural, arredondamentos | Comprovado (compartilhado) |

## QN-01 — Imposto sobre prêmios

- **Onde:** `lib/imposto-premio.ts`; calculadoras de imposto e de rendimento;
  `app/imprensa`; FAQ; páginas e e-mails do bolão ("valores brutos").
- **Atual:** o valor anunciado é bruto, e os 30% incidem só sobre o que passa
  de R$ 2.428,80. "R$ 1 bilhão vira R$ 700 milhões."
- **Correto, segundo os dados:** o valor publicado, a estimativa e o acumulado
  já são líquidos. Acima da isenção, os 30% saem do prêmio inteiro.
- **Demonstração:** ficha 4.3. A Circular 878/2019, item 7.1.1, também diz que
  os 30% incidem sobre o prêmio bruto e que o ganhador recebe o líquido.
- **Ressalva:** a Lei 11.941/2009, art. 56, fala em excedente. Os dados mostram
  o que a Caixa faz, não qual é a leitura correta da lei.
- **Por que crítico:** informa errado o valor que o ganhador recebe, que é a
  definição de crítico nas regras (premiação comprometida), em todas as loterias.
- **Nova prova (Fase 6):** 280 concursos da Mega-Sena, sob quatro rateios: quina
  publicada = 70,00% da parte bruta; quadra, abaixo da isenção, 100,00%. Na Virada
  de 2025, a estimativa era R$ 1 bilhão e a sena publicada somou R$ 1,09 bilhão.
- **Impacto:** desconta o imposto duas vezes; subestima o recebido em cerca de
  30% em qualquer prêmio grande, em todas as loterias.
- **Recomendação:** rever a correção MS-28 como item compartilhado.
- **Teste:** 7170 → bruto R$ 3.172,14, líquido R$ 2.220,50; 6797 → bruto
  R$ 2.112,93, sem imposto.

## QN-02 — Preço único no simulador

- **Onde:** `lib/precos-loteria.ts` (`ERAS_PRECO` sem `quina`).
- **Atual:** R$ 3,00 desde 1994, contra prêmios nominais da época.
- **Correto:** tabela da ficha 4.1, com teto e aviso antes de 2009, e R$ 2,50
  no 7173.
- **Impacto:** custo de até 6 vezes o real entre 2009 e 2011. Retorno médio do
  2057 em diante: 11,3% no site, 21,4% com o preço da época. Nos últimos 100
  concursos (plano grátis) quase não muda.
- **Conferidor:** o retorno usa um só preço, digitado pela pessoa, para todos os
  concursos.
- **Teste:** preço esperado em cada fronteira.

## QN-03 — Projeção de acúmulo

Corrigido na Etapa 5 (`13`), ainda não publicado.

- **Onde:** `lib/probabilidades.ts` (`PARAMS_LOTERIA.quina`, `calcularProjecao`).
- **Atual:** reserva do final 5, São João e Friday ignorados; +20% por acúmulo
  sem calibração; `ticketsMedios` de 40 milhões.
- **Correto:** mediana de 3,2 milhões de apostas nos concursos regulares desde
  julho de 2025.
- **Impacto medido (3.107 concursos):** nos regulares, funciona (17,8% previsto,
  16,9% observado). Nos 12 especiais, previu 17,6% e houve ganhador em 11. Nos 12
  seguintes, previu 92,9% e houve ganhador em 2. No final 5, 15,2% contra 22,1%.
- **Sem arrecadação** (base de 40 milhões), hoje daria 93% em vez de 11%.
- **Recomendação:** tratar especiais, o concurso seguinte e o final 5; trocar a
  base de 40 milhões. Não calibrar os regulares: o ganho medido é desprezível.
- **Teste:** o concurso seguinte a um especial não parte do volume do especial.

## QN-04 — Duque antes de existir

- **Onde:** `premiacao_faixa` (concursos 3677–4084),
  `lib/simulador-pontuacao.ts` e `lib/conferidor.ts`.
- **Atual:** no simulador, 2 acertos nesses 408 concursos viram "faixa
  acumulada" (11,5 por jogo, em média). O Conferidor lista como premiados os 2
  acertos de 1 a 4084 (114,7 por jogo) e diz que "ninguém ganhou aquela faixa".
- **Correto:** 2 acertos não pagavam antes do 4085 (16/05/2016).
- **Recomendação:** tratar por período no código, sem apagar dados.
- **Teste:** 2 acertos no 4084 não premia; no 4085, premia.

## QN-05 — "A Quina acumula pouco"

- **Onde:** `lib/analises.ts:2264` (artigo inteiro) e `:1882`;
  `app/dicas/quina/page.tsx`; `lib/analises.ts:2904`.
- **Atual:** "na maioria dos concursos, pelo menos um bilhete acerte as 5
  dezenas"; "raramente passa muitos concursos seguidos sem um ganhador".
- **Correto:** 63,1% dos concursos ficaram sem ganhador na faixa principal;
  desde 2024, **86,1%**. Houve 87 sequências de 10 ou mais, a maior com 28.
  Mais sorteios por semana não mudam a chance de cada concurso.

## QN-06 — Dias e horário

- **Onde:** `app/dicas/quina/page.tsx`, `lib/artigos.ts:204`,
  `lib/analises.ts:1841`, `:2264` e `:2856` (inclusive a FAQ).
- **Atual:** "5 sorteios por semana", "segunda a sábado", 20h ou 21h.
- **Correto:** 6 por semana: segunda a sexta às 21h, domingo às 11h.

## QN-07 — Probabilidades divergentes

- **Onde:** `lib/analises.ts:1862` em diante, `app/dicas/dia-de-sorte/page.tsx:122`,
  `components/QuizClient.tsx:198`.
- **Correto:** quadra 1 em 64.107; duque 1 em 35,6 (a Caixa publica 36). Outros
  textos do próprio site já usam os valores certos.

## QN-08 — Totais desatualizados

"6.400+" no simulador e "quase 6.900" em dois textos; são 7.192.

## QN-09 — Comparações falsas

- **Atual:** duque é "a mais acessível de todas as loterias federais"; "mais
  fácil até que" os 11 acertos da Lotofácil, "1 em 11,4", na mesma frase.
- **Correto:** 1 em 11,4 é mais fácil que 1 em 35,6. Os 3 acertos da Timemania
  (1 em 28,9) também. O Quiz e `lib/artigos.ts:205` repetem o erro.
- No mesmo artigo: prêmio que "raramente ultrapassa R$ 10–15 milhões" em
  concurso normal (passou de R$ 15 milhões 29 vezes desde 2024) e duque a cada
  "7–8 semanas" (com 6 sorteios semanais, cerca de 6).

## QN-10 a QN-12

- **QN-10:** o relatório mensal só inclui Lotofácil e Mega-Sena. Em
  `lib/relatorio-pdf.ts:325`, o saldo ainda usa R$ 3,00 e R$ 5,00 (sobra do
  MS-04; os preços atuais são R$ 3,50 e R$ 6,00).
- **QN-11:** apostas de 6 a 15 números não podem ser conferidas.
- **QN-12 (agora baixo):** a causa é a MP 1.407/2026, publicada em 10/12/2026, que
  reduziu a parcela de prêmios e IR de 43,79% para 41,68%
  ([Senado](https://www12.senado.leg.br/noticias/materias/2026/12/11/mp-amplia-recursos-de-loterias-para-esporte-e-destina-parcela-a-embratur)).
  Simulador, Conferidor, dicas e artigos ainda dizem 43,79% ou ~43%. A MP depende do
  Congresso. O texto oficial não foi lido.

## QN-13 — Série de acúmulo em concurso especial

- **Onde:** `getAcumulos` e `getContextoConcurso` (`lib/queries.ts`).
- **Atual:** só a Mega da Virada fecha a série sem ganhador.
- **Correto:** São João e Quina Friday também não acumulam.
- **Impacto:** hoje, só o 5002 (2019). Textos do 5003 ao 5007 errados: "10ª vez
  seguida" no 5003 (era a 1ª) e "havia 13 concursos" no 5007 (eram 4). Volta a
  ocorrer se outro especial ficar sem ganhador.

## QN-14 — Crescimento das vendas

Corrigido na Etapa 5 (`13`), ainda não publicado.

- **Onde:** `components/ProjecaoAcumuloCard.tsx:162`.
- **Atual:** "crescem cerca de 20% a cada concurso acumulado".
- **Correto:** +14% no primeiro acúmulo; no décimo, 2,37 vezes o volume inicial
  (a regra dá 3,00). O efeito na chance é pequeno.

## QN-15 — Chance da condição do fechamento

- **Onde:** `components/FechamentoClient.tsx:266` (`Math.round`).
- **Atual:** com 17 dezenas e garantia de 2 pontos, "1 em 3".
- **Correto:** 1 em 3,5. `formatarUmEm`, em `lib/format.ts`, já faz isso.

## QN-16 — Mínimo maior que a estimativa

Corrigido na Etapa 5 (`13`), ainda não publicado.

- **Onde:** `calcularProjecao` e `components/ProjecaoAcumuloCard.tsx:93`.
- **Atual:** nos dados do 4989, do 7159 e do 7172, o acumulado supera a
  estimativa. No 7172, véspera da Quina Friday: mínimo de R$ 62,2 milhões e
  estimativa de R$ 50 milhões.
- **Recomendação:** não exibir estimativa abaixo do mínimo.

## QN-17 e QN-18 — Informativos

- **QN-17:** `lib/markov.ts` e `components/TransicaoClient.tsx` não são usados
  por nenhuma página, e `fn_transicao_markov` não existe no banco.
- **QN-18:** a calculadora de probabilidade usa logaritmos; com 15 números, o
  total de combinações sai com diferença de 21 (na tela) em 6,6 quatrilhões. As chances
  não são afetadas.

## QN-19 — "Maior prêmio da história" congelado na data do concurso

- **Onde:** `getContextoConcurso` (`lib/queries.ts`) e
  `lib/resumo-concurso.ts:185-192`.
- **Atual:** a posição só considera concursos até aquele, mas o texto está no
  presente. O concurso 1, de R$ 27.538,63, "é o maior prêmio por aposta já
  pago". O 5299 "é o 2º maior da história"; em Recordes, é o 10º.
- **Impacto:** 188 páginas da Quina citam uma posição entre as 10 maiores; em
  3 ela ainda vale. Vale para todas as loterias.
- **Recomendação:** manter a consulta e dizer "era, até então, o maior".
- **Teste:** o texto do 5299 não diz "É o 2º maior … da história".

## QN-20 — "Teve ganhador" sem ganhador

- **Onde:** `app/[loteria]/resultados/[numero]/page.tsx:372`,
  `resultados/page.tsx:129`, `opengraph-image.tsx:145`,
  `components/AoVivoClient.tsx:104`, `app/conta/loterias/[loteria]/page.tsx:102`.
- **Atual:** usa só `acumulado`. No 5002 (São João de 2019), a página diz
  "ninguém fez 5 acertos" e, na ficha, "Teve ganhador".
- **Correto:** decidir pelo número de ganhadores da faixa 1.
- **Impacto:** hoje, só o 5002; volta em qualquer especial sem ganhador (raiz
  parecida com a do QN-13).

## QN-21 — "Desde sempre" para 100 concursos

- **Onde:** `components/SimuladorHistoricoClient.tsx:644`.
- **Atual:** no plano grátis, "Se você tivesse jogado esse jogo desde sempre".
- **Correto:** "nos últimos 100 concursos", como já diz o resto da tela.

## QN-22 — Dificuldade invertida

- **Onde:** título em `lib/analises.ts:2264`, que também sai na lista de
  análises; `app/dicas/quina/page.tsx`.
- **Correto:** a chance da Quina é cerca de 2 vezes maior que a da Mega-Sena.
  Reescrever junto com o QN-05: a premissa do artigo não se sustenta.

## QN-23 — O que conta como acúmulo

- **Onde:** `components/AcumulosClient.tsx:174` e `:198`; textos da página.
- **Atual:** "2.654 acúmulos fechados", com média de 2,7 sorteios.
- **Correto:** 1.362 dessas séries têm um só sorteio, sem acúmulo. Acúmulos de
  fato: 1.292, com média de 4,5 sorteios. "Maior prêmio pago por um único
  acúmulo" (6462) é o prêmio por aposta de uma Quina de São João, formado
  sobretudo pela reserva do especial.
- **Recomendação:** chamar de "séries até sair um ganhador" ou separar os casos.

## QN-24 — Ausente não é zero

- **Onde:** páginas de resultado.
- **Atual:** "Arrecadação total R$ 0,00" nos concursos 1 a 2056, com estimativa
  R$ 0,00 em parte deles; "2 acertos: 0 ganhadores, R$ 0,00" do 3677 ao 4084,
  quando a faixa não existia (dados do QN-04).
- **Correto:** "não informado", e a faixa omitida.

## QN-25 — Rótulos do Analisador e do Equilíbrio

- **Onde:** `components/AnalisadorClient.tsx:59-62`,
  `components/EquilibrioClient.tsx:213`, `app/[loteria]/equilibrio/page.tsx:150`.
- **Atual:** para 10-20-30-35-40, o Analisador diz "perfil bem típico, 5 de 7
  características batem com a maioria das combinações"; o Equilíbrio dá 58,
  "razoável, características afastadas do meio". Só 2 das 7 têm mais da metade
  das combinações; 4 pares, por exemplo, têm 15,2%.
- **Legenda do Equilíbrio:** "muito frequente nos sorteios" e "perfil médio
  historicamente observado", mas a nota não usa sorteios. Também "característca".
- **Recomendação:** "são comuns" no lugar de "batem com a maioria"; legenda pela
  posição entre as combinações possíveis.

## QN-26 — Chance proporcional em cada faixa

- **Onde:** `app/calculadoras/probabilidade-loteria/page.tsx:47`.
- **Correto:** só a faixa principal cresce na proporção. Com 15 números (3.003
  vezes o custo): quina 3.003 vezes, quadra 237, terno 34, duque 6,8.

## QN-27 — Formatação

- Ponto decimal: "R$29.3M" e "10.7x" (`AcumulosClient.tsx:39`, `:170`, `:201`);
  "1 em 24.0 milhões" (`CalcClient.tsx:49-51`); "0.85 %" e "201.97" nas tabelas.
- "em 1 prêmios", "1 ímpares"; "0,0%" para 0,04%; "somas de 0 a 24", com mínimo
  possível de 15; "6% dos sorteios" (6,25%).
- "Simulador abaixo" e "linha do tempo abaixo", que ficam acima do texto.

## Classificação final: origem e teste

Mudanças na Fase 6: QN-01 de alto para crítico; QN-12 de informativo para baixo.

| ID | Origem do erro | Teste que comprova a correção |
|---|---|---|
| QN-01 | Regra incorreta; componente compartilhado | Existe (`it.fails`) |
| QN-02 | Parâmetro ausente | Existe (`it.fails`) |
| QN-03 | Fórmula inadequada e parâmetro errado | Existe (`it.fails`), mais novo backtest |
| QN-04 | Regra por período ignorada; dado do importador | Existe (`it.fails`) |
| QN-05, 06, 08, 09, 22 | Texto | A criar: números e dias citados contra os dados e a agenda |
| QN-07 | Texto | A criar: comparação com `referencia.ts` |
| QN-10, 11, 17 | Parâmetro antigo; limitação; código morto | Não se aplica |
| QN-12 | Regra mudou em 10/12/2026 | A criar: percentual vigente numa só constante |
| QN-13 | Implementação (SQL compartilhado) | `todo`: séries do 5002 ao 5007 |
| QN-14, 15, 16 | Fórmula; apresentação; implementação | Existem (`it.fails`) |
| QN-18 | Implementação (ponto flutuante) | `todo`: C(80,15) exato |
| QN-19 | Apresentação compartilhada | A criar: texto do 5299 |
| QN-20 | Implementação compartilhada | A criar: 5002 sem "Teve ganhador" |
| QN-21, 25, 26, 27 | Texto compartilhado | A criar: texto renderizado |
| QN-23 | Definição | A criar: 1.292 séries com 2 ou mais sorteios |
| QN-24 | Dado ausente tratado como zero | A criar: páginas do 37 e do 4084 |
