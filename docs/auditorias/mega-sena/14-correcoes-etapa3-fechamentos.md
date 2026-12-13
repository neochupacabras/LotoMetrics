# 14 — Fechamentos (Etapa 3.5)

12/12/2026, branch `fix/mega-sena-fechamentos` (sobre `fix/mega-sena-projecao`). Item MS-20.

- `gerarFechamentoReduzido` agora roda também uma cobertura gulosa completa
  (melhor jogo entre todos os do pool, heap preguiçoso, poda de jogos
  redundantes) e fica com a construção de menos jogos. Só roda quando há
  até 1,2 milhão de pares jogo × subconjunto (fica de fora a Lotofácil com
  19 e 20 dezenas). A garantia continua conferida por força bruta.
- Mega-Sena: 12/5 de 226 para 172 jogos (mínimo teórico 132); 16/5 de
  1.420 para 840. A soma dos 20 planos caiu mais de 20%, e nenhum piorou.
  As outras loterias também ganham, porque o algoritmo é compartilhado.
- `OPCOES_BOLAO` foi regenerado com `evidencias/fase2/fech-tabela.ts`. Os
  textos da Lotofácil que citam totais foram atualizados (dicas/fechamento,
  lib/analises.ts).
- A tela do fechamento mostra a cota de Schönheim (`cotaSchonheim`) e avisa
  que o resultado não é necessariamente o menor; a página de fechamentos
  explica o mesmo.
- Pior tempo medido: Lotofácil 19/14 em 3,6 s (antes 2,0 s); Mega 16/5 em
  0,4 s.
- 635 testes passando, `tsc` limpo, lint sem avisos novos. Telas não
  conferidas no servidor local.
