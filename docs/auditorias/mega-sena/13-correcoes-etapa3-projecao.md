# 13 — Projeção de acúmulo (Etapa 3.3)

12/12/2026, branch `fix/mega-sena-projecao` (a partir de
`fix/mega-sena-destaques`). Itens MS-05 e MS-17.

## Problemas

- **MS-17**: apostas do próximo concurso = arrecadação do último ÷ preço ×
  (1 + 0,2 · acumulados). A arrecadação do último **já** reflete os
  acúmulos que vieram antes dele, então o crescimento era contado duas
  vezes; depois de um ganhador, o modelo não sabia que as vendas caem. Sem
  arrecadação, supunha 80 milhões de apostas (real: 9,7 mi).
- **MS-05**: a projeção não recebia o número do concurso: ignorava a regra
  de final 0 ou 5 e a Mega da Virada, que não acumula.

## O que mudou

| Item | Antes | Depois | Prova |
|---|---|---|---|
| Volume | apostas(último) × (1 + 0,2·k) | apostas(último) × r(k próximo) ÷ r(k último). Na Mega-Sena, r(k) vem dos concursos reais (`CALIBRACAO_PROJECAO_MEGASENA.crescimento`); nas outras loterias segue 1 + 0,2·k, agora só com o passo. Nova consulta `getConcursosAcumuladosAntesDoUltimo` para quando o último teve ganhador | Teste "só o passo de crescimento"; depois de 6 acumulados e um ganhador, o volume volta a ÷ r(6) |
| Final 0/5 | ignorado | ×1,21 no concurso de final 0 ou 5 e ÷1,21 no seguinte; aviso no cartão sobre a reserva de 25% | Teste |
| Virada | ignorada | Próximo concurso em 31/12 → o cartão diz que a Virada não acumula (o prêmio vai para a quina) e não mostra a estimativa | Teste |
| Cobertura | 1 aposta = 1 combinação | × 0,93 (ganhadores observados ÷ esperados): tarifa do bolão e apostas repetidas | Teste |
| Sem arrecadação | 80 mi de apostas | 9,7 mi (mediana desde 2024) | `it.fails` MS-17 → `it` |
| Texto | "leva em conta o crescimento de interesse" | Diz que é estimativa de modelo, ajustada aos concursos desde 2016, com erro de ~16% no volume | — |

## Calibração e validação

`evidencias/fase2/proj2.mjs`: ajuste nos concursos de 2016 a 2699 e
validação nos concursos 2700–3084, sem a Virada. Fora da amostra de ajuste:

| | Previsto (média) | Observado | Brier |
|---|---|---|---|
| Modelo antigo | 29,3% | 14,4% | 0,149 |
| Modelo novo | 18,0% | 14,4% | 0,118 |

Erro mediano do volume previsto: 16%. O modelo novo ainda superestima um
pouco a chance de ganhador.

Concursos recentes de produção (`evidencias/fase2/proj-recentes.ts`,
consulta só de leitura até o concurso 3097):

- **3075**: o antigo previa 115 mi de apostas (90% de chance de ganhador),
  o novo 35 mi (48%); foram 19 mi.
- **3096**, logo depois de um ganhador: o antigo previa 14,2 mi (25%), o
  novo 2,8 mi (5%); foram 4,1 mi.
- **3098** (próximo, 13/12): o novo dá 10,1%; o antigo, 12,6%.

## Limites

- Só a Mega-Sena tem calibração. Nas outras loterias muda apenas o
  conserto da contagem dupla (o fator de crescimento passa a ser o passo
  entre os dois concursos); a calibração fica para a auditoria de cada uma
  (a da Lotofácil já apontou o fator +20%, LF-07).
- r(k) acima de 8 acumulados se apoia em poucos concursos (6 a 14 por
  passo).
- Telas não conferidas no servidor local (Postgres local parado).
