# 12 — Destaques e Equilíbrio (Etapas 0.4, 3.1 e 3.2)

12/12/2026, branch `fix/mega-sena-destaques` (a partir de
`fix/mega-sena-grade`). Vale para todas as loterias, como as Etapas 2 e 3.4.

## Etapa 0.4 — decisão

O usuário escolheu, entre as opções medidas nos 3.084 concursos reais:

- **Destaques**: "incomum" = alguma característica tão extrema quanto só
  **2,5%** das combinações possíveis (cauda). As alternativas eram 1% (~3%
  dos concursos), 5% (~21%) ou tirar o rótulo.
- **Equilíbrio**: nota pela mesma cauda, pesos iguais e documentados.

Medição das opções: `evidencias/fase2/destaques-opcoes.mjs` (histórico) e
`evidencias/fase2/calib-tipicidade.ts` (caudas exatas e jogos aleatórios).

## O que mudou

| Item | Problema | Antes | Depois | Prova |
|---|---|---|---|---|
| — | base comum | Cada ferramenta comparava a frequência do **valor exato** no histórico | `lib/tipicidade.ts`: distribuições exatas de cada característica (as do Analisador; Super Sete com colunas independentes, dígito pode repetir) e `cauda(dist, v) = min(P(X ≤ v), P(X ≥ v))` | `lib/tipicidade.test.ts`: soma 100% nas 9 loterias; Super Sete = Binomial e convolução |
| 3.1 | MS-14 (e LF-21 da Lotofácil) | "Resultado incomum" se a frequência do valor exato < 15%; com a soma em faixas de 10 (máx. ~10%), **100%** dos concursos da Mega-Sena (85,6% da Lotofácil) | O fato do concurso é a característica de menor cauda; "incomum" se ela for ≤ 2,5% (`LIMIAR_INCOMUM_PCT`). Texto diz de que lado ("só 1,9% das combinações possíveis têm valor tão baixo ou mais baixo") e mantém o % do histórico; percentuais com vírgula (MS-37) | Concursos reais da Mega-Sena: **10,5%** incomuns (124 pela soma, 67 por pares, 67 pela moldura…). Jogos aleatórios: entre 5% e 16% na Mega-Sena, Lotofácil e Quina (teste) |
| 3.2 | MS-15 (e LF-08/LF-27) | Nota pela frequência do valor exato com teto de 12%; pesos "calibrados" sem registro (soma 30%, moldura 0); Mega-Sena: **84,7%** "típico", 0% "atípico", nota 100 impossível | Cada critério: cauda de 50% → 100 pontos, 0% → 0 (linear); nota = média com pesos iguais (7 critérios; 6 na Lotomania e Super Sete, sem moldura); faixas 80 / 65 / 50 (`FAIXAS_EQUILIBRIO`). Sem consulta ao banco: a nota não muda com novos concursos. Valida tamanho e faixa das dezenas | Mega-Sena (40.000 jogos aleatórios): **23,8%** típico, 49,4% equilibrado, 23,6% razoável, **3,3%** atípico; nas outras loterias, atípico entre 2% e 11%; nota 100 alcançável; 01-02-03-04-05-06 sai atípico (testes) |

Textos da página do Equilíbrio, do componente e do catálogo de ferramentas
passam a dizer "entre todas as combinações possíveis" em vez de "em relação
ao histórico", e a explicar a régua e as faixas novas.

## Telas afetadas

- `/[loteria]/destaques` (e o destaque da newsletter semanal, que usa a
  mesma função): título e frase do "fato do concurso".
- `/[loteria]/equilibrio`: nota, classe, barras por critério (agora com
  "X% das combinações possíveis têm valor tão baixo ou mais baixo") e
  explicação da página.

## Limites

- Telas não conferidas no servidor local (Postgres local parado); a
  conferência foi pelos testes e pelos scripts de calibração.
- A seleção de dezenas do Equilíbrio na Super Sete não permite repetir
  dígito (já era assim); fica para a auditoria da Super Sete.
- Os itens LF-08, LF-21 e LF-27 da auditoria da Lotofácil ficam cobertos
  por `lib/tipicidade.test.ts`; os documentos daquela auditoria não foram
  alterados.
