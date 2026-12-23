# 07 — Plano de correção (Quina)

22/12/2026. **Andamento:** Etapas 1 a 3 publicadas em 23/12/2026 (`09`
a `11`); Etapa 4 publicada em 23/12/2026 (`12`, PR 97); Etapa 5 publicada em 23/12/2026 (`13`,
PR 98); Etapa 6 feita em 23/12/2026 (`15`), ainda não publicada.
Cada etapa depende de autorização e vira um
branch e um PR próprios. A ordem segue gravidade, urgência, risco e dependências.

**Regra geral.** Defeito em código compartilhado se corrige pela regra de cada
loteria, sem caso especial novo. Ao fim de cada etapa: suíte inteira, `tsc`, lint
e tela conferida nas outras loterias afetadas.

## Decisões necessárias

| # | Decisão | Recomendação | Bloqueia |
|---|---|---|---|
| D1 | O que fazer com as duas calculadoras que descontam imposto do valor anunciado | Tratar o anunciado como o que a pessoa recebe. A de imposto passa a mostrar o caminho inverso (quanto era o bruto e quanto ficou retido); a de rendimento deixa de descontar os 30% | Etapa 1 |
| D2 | Projeção em São João, Quina Friday e no concurso seguinte | No especial, usar o volume da edição anterior; no seguinte, partir do último concurso regular. Sem dado, não mostrar a chance | Etapa 5 |
| D3 | Preço antes do 2057 (26/05/2009), sem fonte | R$ 0,50 como teto, com nota na tela, como na Mega-Sena | 4.1 |
| D4 | O que a tela Acúmulos chama de "acúmulo" | Contar só séries com 2 ou mais sorteios (1.292) | 3.5 |

## Etapa 1 — Imposto (urgente: antes da Mega da Virada)

Afeta todas as loterias. Hoje `/imprensa` diz que um prêmio anunciado de R$ 1
bilhão "vira" R$ 700 milhões; os dados indicam que o ganhador recebe R$ 1 bilhão.

| # | Problema | Ação | Prova |
|---|---|---|---|
| 1.1 | QN-01 | `lib/imposto-premio.ts`: 30% sobre o prêmio bruto inteiro quando passa da isenção; função que parte do valor publicado | `it.fails` QN-01 vira `it`; 7170: bruto 3.172,14, líquido 2.220,50 |
| 1.2 | QN-01 | Calculadoras de imposto e de rendimento, conforme D1 | R$ 1 bi anunciado → R$ 1 bi recebido |
| 1.3 | QN-01 | Textos: `/imprensa`, `/mega-da-virada`, `lib/faq.ts:59-64`, `lib/calculadoras.ts`, `lib/analises.ts:3264` e `:3338`, `app/dicas/como-os-premios-sao-calculados`, `retorno-ao-apostador`, `app/b/[slug]/page.tsx:121`, `lib/email-templates.ts:564` | Nenhum texto chama de bruto o valor publicado |

- **Cuidado:** entre R$ 1.700,16 e R$ 2.428,80, um valor publicado pode vir de um
  prêmio isento ou de um tributado. A calculadora inversa não deve escolher um.
- **Dependência:** `lib/auditoria/mega-sena/imposto.test.ts` confirma a regra
  antiga e precisa ser revisto. Os textos devem dizer o que a Caixa publica e paga,
  sem afirmar qual leitura da Lei 11.941/2009 é a correta.

## Etapa 2 — Textos da Quina (risco baixo)

| # | Problema | Ação | Prova |
|---|---|---|---|
| 2.1 | QN-05, QN-22 | Reescrever o artigo "por que ela acumula menos": a premissa é falsa. Usar 63,1% sem ganhador (86,1% desde 2024) e a chance maior que a da Mega-Sena. Ajustar `:1882`, `:2904` e a dica. Manter o endereço | Teste que recalcula os números citados |
| 2.2 | QN-06 | Dias e horários lidos de `lib/calendario.ts` | Teste: nenhum texto da Quina diz "segunda a sábado" |
| 2.3 | QN-07 | 1 em 64.107 e 1 em 36 nos três lugares | Comparação com `referencia.ts` |
| 2.4 | QN-08 | Total de concursos lido do banco, ou sem número | Revisão |
| 2.5 | QN-09 | Trocar "a mais acessível de todas" por "exige só 2 acertos"; corrigir prêmio típico e 6 semanas | Revisão |

## Etapa 3 — Textos e apresentação compartilhados (risco baixo)

| # | Problema | Ação | Prova |
|---|---|---|---|
| 3.1 | QN-19 | "Era, até então, o maior prêmio…" | Texto do 5299 não diz "É o 2º maior" |
| 3.2 | QN-20 | "Teve ganhador" pelo número de ganhadores, nos 5 lugares | 5002: "Sem ganhador" |
| 3.3 | QN-12 | 43,79% → 41,68%, numa constante única, com a data da mudança | Um só lugar com o percentual vigente |
| 3.4 | QN-21, QN-26 | "Nos últimos N concursos"; "aumenta a chance", sem "proporcionalmente" para cada faixa | Revisão |
| 3.5 | QN-23 | Conforme D4; "maior prêmio por aposta" no lugar de "por um único acúmulo" | 1.292 séries, média 4,5 |
| 3.6 | QN-24 | "Não informado" para arrecadação e estimativa ausentes; omitir faixa que não existia | Páginas do 37 e do 4084 |
| 3.7 | QN-25 | "São comuns"; legenda do Equilíbrio pelas combinações possíveis | Mesmo jogo sem veredito oposto |
| 3.8 | QN-15, QN-27 | `formatarUmEm`; vírgula decimal, plurais e valores muito pequenos | `it.fails` QN-15 vira `it` |

## Etapa 4 — Simulador, Conferidor e acúmulos (risco médio)

| # | Problema | Ação | Prova |
|---|---|---|---|
| 4.1 | QN-02 | `ERAS_PRECO.quina` pela ficha 4.1, mais R$ 2,50 no 7173; nota na tela (D3) | 13 `it.fails` viram `it`; retorno médio de 21,4% desde o 2057 |
| 4.2 | QN-04 | Duque só a partir do 4085, no código; dados do banco intocados | 3 `it.fails` viram `it` |
| 4.3 | QN-13 | Especiais que não acumulam fecham a série | 5003: 1ª vez, não 10ª; 5007: 4 concursos, não 13 |
| 4.4 | QN-18 | Total de combinações com inteiros exatos | C(80,15) = 6.635.869.816.740.560 |

- 4.1 quebra `lib/auditoria/lotofacil/simulador.test.ts:38`, que usa a Quina como
  loteria sem tabela de preços. Trocar o exemplo.
- 4.3 pode exigir função SQL nova: nesse caso há migração, com autorização própria.
- Avisar na tela que o retorno do histórico completo mudou.

## Etapa 5 — Projeção (risco médio; depende de D2)

**Feita em 23/12/2026** (`13-correcoes-etapa5-projecao.md`), com dois ajustes no plano explicados lá.

| # | Problema | Ação | Prova |
|---|---|---|---|
| 5.1 | QN-03 | Tratar especial, concurso seguinte e final 5; base sem arrecadação de 40 para 3,2 milhões | 4 `it.fails` viram `it`; novo backtest com o seguinte perto de 17% (hoje 93%) e os regulares sem piora |
| 5.2 | QN-14 | Texto e fator pelo crescimento observado | `it.fails` vira `it` |
| 5.3 | QN-16 | Não mostrar estimativa menor que o acumulado | `it.fails` vira `it` |

A dificuldade de 5.1 é identificar os especiais: o banco não os marca. Uma lista
de concursos no código resolve o passado; o próximo depende da data anunciada.

## Etapa 6 — Informativos

**Feita em 23/12/2026** (`15-correcoes-etapa6-informativos.md`).

- QN-10: atualizar os preços fixos de `lib/relatorio-pdf.ts:325`.
- QN-11: aceitar apostas de 6 a 15 números (funcionalidade nova).
- QN-17: remover o código de transições sem uso.

## Ordem

Etapa 1 primeiro, pela data da Virada. As Etapas 2 e 3 não dependem das outras.
Depois 4 e 5. A Etapa 6 pode esperar.
