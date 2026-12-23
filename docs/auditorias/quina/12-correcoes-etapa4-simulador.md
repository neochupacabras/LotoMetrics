# 12 — Correções: Etapa 4, simulador, Conferidor e acúmulos

23/12/2026, branch `fix/quina-etapa4-simulador`. QN-02, QN-04, QN-13 e QN-18.
Sem migração: a regra dos acúmulos está em consultas dentro do código. O banco não
foi alterado.

## O que mudou

| Item | Antes | Agora |
|---|---|---|
| QN-02 | R$ 3,00 em todos os concursos | Preço da época (`lib/precos-loteria.ts`), com R$ 2,50 no 7173 |
| QN-04 | 2 acertos antes do 4085 contavam como faixa "acumulada" ou premiada | Não contam, no simulador, no comparador e no Conferidor |
| QN-13 | Série só fechava com ganhador ou na Virada | Fecha também em especial que não acumula |
| QN-18 | C(80, 15) aproximado por logaritmos | 6.635.869.816.740.560, em inteiros (`lib/combinacoes.ts`) |

## QN-02: efeito no resultado

Retorno médio de todas as combinações (`evidencias/etapa4/saida-precos.txt`):

| Período | Com R$ 3,00 | Com o preço da época |
|---|---|---|
| Histórico completo (Premium) | 8,9% | 21,0% |
| Do 2057 em diante | 11,3% | 21,4% |

- No plano grátis (100 concursos), só o 7173 muda.
- Antes do 2057 não há fonte: vale a decisão D3, R$ 0,50 como teto. A página do
  simulador explica isso e avisa que o resultado do histórico completo mudou.
- O 2508 fecha tanto com R$ 0,50 quanto com R$ 0,75; a tabela muda no 2509.

**Arrecadação que não é múltipla do preço.** São 189 concursos entre o 3797 e o 4093,
8 entre o 6770 e o 6777, e o 7173. Não contradizem o preço da aposta simples, que nessas datas vem de
notícias. Hipótese, não comprovada: apostas de 6 e 7 números com preço próprio até
maio de 2016, e apostas repetidas compradas antes do reajuste de 2025.

O Conferidor continua com o preço digitado pela pessoa, igual para todos os
concursos. O texto agora diz isso e avisa que o gasto antigo fica superestimado.

## QN-13: a regra

A série fecha se houve ganhador **ou** se o concurso está marcado como "não
acumulou". Sem ganhador e sem acumular, o banco tem dois concursos em todas as
loterias, ambos especiais: Quina 5002 (São João de 2019) e Dupla Sena 1771 (Páscoa de 2018).

- 5003: primeiro da série (dizia "10ª vez seguida"). 5007: 4 concursos (dizia 13).
- A mesma regra vale para Acúmulos, Recordes, texto do resultado e a contagem de
  acúmulos da projeção.
- A série que termina no especial sem ganhador (4994–5002) não entra na tela
  Acúmulos, que lista as que terminaram com prêmio pago na faixa principal. O total
  segue em 1.293; a média vai de 4,51 para 4,50 sorteios.
- As contagens das outras oito loterias não mudaram.

## Provas

- 13 `it.fails` do QN-02 e 3 do QN-04 viraram `it`; `etapa4.test.ts` cobre QN-13 e QN-18.
- `evidencias/etapa4/contexto.sql` e `acumulos.sql` são as consultas reais do código,
  extraídas por teste e rodadas em produção, só leitura.
- O exemplo de loteria sem tabela de preços, no teste da Lotofácil, passou da Quina
  para a Dupla Sena.

## Limites

- Simulador, Conferidor, Acúmulos e resultados dependem do banco: conferir na
  prévia do PR.
- Sem fonte do preço antes de 26/05/2009.
