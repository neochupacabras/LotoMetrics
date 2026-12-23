# 15 — Etapa 6: relatório, aposta múltipla e código sem uso

23/12/2026, branch `fix/quina-etapa6-informativos`. QN-10, QN-11 e QN-17. Sem migração.

## QN-10 — Relatório mensal em PDF

O problema era maior que o preço fixo. O site deixa salvar jogos das nove loterias,
mas o relatório só conhecia duas: um jogo da Quina sairia como "Mega-Sena" e sem
prêmios. Em 23/12/2026 só havia jogos da Lotofácil salvos (351), então nenhum
relatório saiu com a loteria trocada; o saldo por jogo, porém, usava R$ 3,00 e não
R$ 3,50.

- `lib/relatorio-dados.ts` monta os dados para o download e para o e-mail mensal, que
  tinham cópias separadas. Usa a conferência das notificações (`lib/conferencia.ts`) e o
  preço da época de cada concurso, incluindo a Quina Friday.
- +Milionária: prêmio e saldo ficam em branco, porque os trevos não são salvos. Dia de
  Sorte e Timemania avisam que o Mês da Sorte e o Time do Coração não entram.
- Consulta nova rodada em produção (só leitura), novembro de 2026: mesmo número de
  concursos da antiga nas nove loterias.

## QN-11 — Apostas de 6 a 15 números no Conferidor

- Só na Quina. `lib/aposta-multipla.ts` tem a lista de loterias liberadas.
- A tela mostra quantas apostas simples o jogo contém e o custo de hoje; a tabela de
  prêmios diz quantas simples premiaram em cada faixa (7 números com 3 acertos: 6 com 3
  e 12 com 2).
- O retorno multiplica o gasto e soma todas as faixas. O duque só conta desde o 4085.
- A foto do bilhete lê a linha inteira, com aviso para conferir. Antes leria só os 5
  primeiros números como "leitura precisa".
- Contagens e prêmios conferidos por enumeração, sem usar a fórmula do site.

**Fora:** salvar, simular e receber alerta de aposta múltipla.

## QN-17 — Transições

Removidos `lib/markov.ts`, `lib/markov-actions.ts` e `components/TransicaoClient.tsx`.

## Achados fora da Quina, não corrigidos

- `FAIXAS_PREMIADAS.diadesorte` inclui 2 e 3 acertos, que não têm faixa no banco (vai de
  4 a 7). O Conferidor do Dia de Sorte conta esses casos como premiados.
- No PDF, o total de páginas do rodapé não bate ("Página 6 de 12" em um arquivo de 8).

## Verificação

Testes em `lib/auditoria/quina/etapa6.test.ts` (23). O teste MS-04 da Mega-Sena passou a
olhar o módulo novo. PDF de amostra conferido à vista. Conferidor visto na prévia do PR 100: 7 números em 7.193 concursos, prêmio total igual ao recalculado no banco. As rotas do relatório, que exigem login, não foram executadas.
