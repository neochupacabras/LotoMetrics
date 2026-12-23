# 11 — Correções: Etapa 3, textos e apresentação compartilhados

23/12/2026, branch `fix/quina-etapa3-compartilhados`. QN-12, QN-15, QN-19, QN-20,
QN-21, QN-23, QN-24, QN-25, QN-26 e QN-27. Vale para **todas as loterias**. Nenhum
cálculo de prêmio, custo ou probabilidade mudou.

## O que mudou

| Item | Antes | Agora |
|---|---|---|
| QN-12 | 43,79% (ou 43,35%, ~43%, 45%, 55%) escrito em 12 arquivos | 41,68%, de `lib/repasse.ts`; Simulador e Conferidor citam também o valor anterior |
| QN-19 | "É o 2º maior prêmio da história" em página antiga | "Era, até este concurso, o 2º maior"; nos 100 primeiros concursos, nada |
| QN-20 | "Teve ganhador" sempre que não acumulou | Decide pelo número de ganhadores (`lib/situacao-concurso.ts`), nas 5 telas |
| QN-21 | "desde sempre" | "nos N concursos analisados" |
| QN-23 | 2.654 "acúmulos", média 2,7 | Só séries com 2 ou mais sorteios (D4); "prêmio por aposta" |
| QN-24 | R$ 0,00 para o que a Caixa não informou | "não informado"; o duque some antes do concurso 4085 |
| QN-25 | "batem com a maioria das combinações"; legenda por sorteios | "são comuns"; legenda pela posição entre as combinações; "a maioria das características" (era "todas") no jogo muito típico do Equilíbrio |
| QN-26 | A chance cresce na proporção do preço em cada faixa | Só a da faixa principal; corrigido também no artigo de quina e sena da Mega-Sena |
| QN-15, QN-27 | "1 em 3"; "0.85%"; "1 prêmios"; "0,0%"; "somas de 0 a 24" | "1 em 3,5"; vírgula; singular; "menos de 0,1%"; "15 a 24" |

## O repasse, agora com fonte oficial

O texto da MP 1.407/2026 foi lido no site do Senado, e a Lei 13.756/2018
atualizada, no da Câmara (fecha a pendência do `08`):

- Art. 16, II, "i": 41,68% para prêmios e imposto de renda, desde 10/12/2026.
- Medido na Lotofácil: 43,790% antes e 41,680% desde 13/12
  (`evidencias/etapa3/repasse.sql`).
- **Timemania segue outro artigo (17, II, "k"): 50%.** O Simulador e o Conferidor
  dela diziam 43,79%.
- A tabela "para onde vai o dinheiro" da dica de retorno era aproximada (Caixa
  ~22%, segurança ~6%). Passa a ter os percentuais da lei, que somam 100%.
- O "retorno líquido" da Lotofácil era ~30%; o certo é ~37%, porque os prêmios fixos
  e os de 14 acertos são isentos. Na Mega-Sena, ~30%.

A MP ainda depende do Congresso. Se cair ou mudar, basta alterar `lib/repasse.ts`.

## Provas

- `lib/auditoria/quina/compartilhados.test.ts`; um dos testes varre `app`,
  `components` e `lib` e falha se alguém escrever o percentual à mão.
- O `it.fails` do QN-15 virou `it`. Três testes que guardavam valores antigos foram
  atualizados (dois da Mega-Sena: MS-33 e MS-08; um do Analisador).
- `evidencias/etapa3/acumulos.sql`: 1.293 acúmulos da Quina, média de 4,5 sorteios
  (1.292 até o 7192), e os totais das outras oito.
- Dicas, matemática, calculadoras e artigo conferidos em servidor local.

## Limites

- Resultados, Acúmulos, Simulador, Conferidor, Analisador, Equilíbrio, Gerador,
  Heatmap e tabelas dependem do banco: só foram vistos por testes e tipos. Conferir
  na prévia do PR.
- Páginas de resultado ficam em cache por até 24 horas.

## Fora desta etapa

- QN-04 no Simulador e no Conferidor, QN-13 e QN-02 (Etapa 4); projeção (Etapa 5).
