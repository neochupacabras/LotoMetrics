# 14 — Mega da Virada em 1º de janeiro e chances da projeção

23/12/2026, branch `fix/virada-data-e-chances`. Problemas achados ao conferir o PR 98.
Não são da Quina; ficam aqui porque a conferência dela os revelou. Sem migração.

## Mega da Virada 2026 (concurso 3100)

A Caixa marcou o sorteio para 01/01/2027, às 11h.

- **Fontes:** CNN Brasil (19/12/2026), Forbes (21/12/2026) e a data do próximo sorteio
  no resultado do 3099, gravada no banco. As matérias dão ainda o fim das apostas (22h de
  31/12) e das cotas vendidas pela Caixa (9h de 01/01). O site oficial não pôde ser lido.
- **Corrigido:** página `/mega-da-virada` (texto, perguntas e contagem), dois artigos
  datados, dois textos que citavam 31 de dezembro, o calendário (21h para 11h) e a
  contagem da página "ao vivo".
- **Edição de 2027 em diante:** sem anúncio, a página diz "data tradicional". Cada nova
  data anunciada entra em `AGENDA_VIRADA` (`lib/mega-da-virada.ts`) e em `PAUSAS_AGENDA`.
- **Calendário, todas as loterias:** uma pausa encerrada não faz mais o site ignorar a
  data oficial da Caixa. Isso acontecia com a Lotofácil desde setembro.

## Concurso seguinte à Virada

A projeção partia do volume da Virada e daria 98% a 99% de chance. Agora parte do
concurso anterior a ela. Nas 17 edições, nenhum concurso seguinte teve ganhador; o
volume real foi de 0,37 a 1,85 vez o previsto (mediana 0,82).

## Chance da faixa principal

A projeção usava C(n, m) em todas as loterias. `umEmFaixaPrincipal` corrige quatro:

| Loteria | Antes: 1 em | Agora: 1 em |
|---|---|---|
| Lotomania | 536 quintilhões | 11.372.636 |
| Timemania | 3.176.716.400 | 26.472.637 |
| +Milionária | 15.890.700 | 238.360.500 |
| Super Sete | 120 | 10.000.000 |

Quatro textos diziam 238.360.656 para a +Milionária; o certo é 238.360.500.

O volume de apostas e o crescimento de 20% por acúmulo dessas loterias continuam sem
calibração: isso é assunto da auditoria de cada uma.
