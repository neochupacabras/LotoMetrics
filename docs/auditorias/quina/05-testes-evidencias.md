# 05 — Testes independentes e evidências (Fase 4)

22/12/2026 · Vitest 3.2.7 · `a6cf1cc` · nenhum código de produção alterado.

## 1. Onde estão

| Arquivo em `lib/auditoria/quina/` | Cobre | Testes | Falhas esperadas |
|---|---|---|---|
| `referencia.ts` | Implementação própria, a partir da ficha: combinações exatas, tabelas da Caixa, preços, moldura, enumeração, verificador de garantia, 4 concursos reais | — | — |
| `probabilidades.test.ts` | Probabilidades, parâmetros, agenda, ciclo, volante, conferência, validação do jogo, projeção | 47 | 6 |
| `analisador.test.ts` | Analisador, Equilíbrio, régua dos Destaques | 15 | 0 |
| `gerador.test.ts` | Gerador e Data da sorte | 9 | 0 |
| `fechamento.test.ts` | 36 planos, entradas inválidas, propriedades | 52 | 1 |
| `simulador.test.ts` | Simulador, retorno de referência, preços, Conferidor, imposto | 36 | 17 |
| `pendentes.test.ts` | 5 itens que ainda não dá para testar | 5 `todo` | — |

Rodar: `npx vitest run lib/auditoria/quina` (cerca de 7 s).

**Convenção:** `it.fails` marca um erro comprovado e ainda não corrigido. O
teste passa enquanto o erro existir. Quem corrigir troca `it.fails` por `it`.

## 2. Resultado

- **Quina:** 159 passando, 5 `todo`, em três execuções seguidas. Dos 159, 135
  confirmam comportamento correto e **24 registram erros conhecidos** (23 desde a Etapa 1, ver `09`).
- **Projeto inteiro:** 809 passando, 15 `todo`, nenhuma falha (antes: 650).
- `tsc --noEmit` e `eslint` sem erros.
- As 24 falhas esperadas foram conferidas uma a uma: todas falham na comparação
  do valor errado, e nenhuma por defeito do próprio teste.

Um acerto em material da auditoria: `fase2/prob-fech.ts` usava uma sintaxe que o
`tsc` do projeto recusa. Foi ajustado e rodado de novo, com o mesmo resultado.

## 3. O que foi exercitado

| Tipo pedido nas regras | Exemplos |
|---|---|
| Limites | Apostas de 5 e 15; dezenas 1 e 80; pools de 6 e 17; 75 dezenas excluídas |
| Entradas inválidas | Vazio, repetida, 0, 81, decimal, texto, pool de 5 e de 18, garantia inexistente |
| Dados incompletos | Concurso sem premiação; quina sem ganhador; período vazio |
| Resultados conhecidos | 44 células e 11 preços da Caixa; C(80,5); ciclo por uma segunda fórmula |
| Contagem exaustiva | Universo de 12 números; as 24.040.016 combinações na soma, na sequência e no prêmio médio do 7170 |
| Simulação x teoria | 200 mil sorteios; 100 mil jogos gerados; 40 mil sorteios contra um fechamento |
| Propriedades | Soma das chances igual a 1; quina e quadra crescem com a aposta; simetria da soma; ordem do jogo não importa |

## 4. Cobertura por problema

| Problema | Teste | Situação |
|---|---|---|
| QN-01 | Quadra do 7170: bruto 3.172,14; líquido 2.220,50. O site dá 2.949,14 | `it.fails` |
| QN-02 | 13 concursos nas fronteiras de preço, entre o 2057 e o 7173 | `it.fails` |
| QN-03 | Base sem arrecadação; São João 7051 (previsto 4,8 mi, real 148,5 mi); 7174 (previsto 20,4 mi, real 1,4 mi); final 5 | 4 `it.fails` |
| QN-04 | Duque do 4084 no simulador, na lista do Conferidor e no retorno | 3 `it.fails` |
| QN-14 | Volume com 10 acúmulos | `it.fails` |
| QN-15 | Arredondamento na tela de fechamento | `it.fails` |
| QN-16 | Estimativa abaixo do mínimo, véspera do 7173 | `it.fails` |
| QN-05 a QN-09 | Textos: conferidos na Fase 5 (`03b`); teste junto com a correção | `todo` |
| QN-12, QN-13, QN-18 | Texto, SQL e função interna do componente | `todo` |
| QN-10, QN-11, QN-17 | Informativos, sem teste | — |

O QN-13 está demonstrado por script em `evidencias/fase2/saida-resumo.txt`.

## 5. Limites

- O Conferidor foi testado com o banco simulado; os dados de produção foram
  usados nos scripts da Fase 2.
- Carteira, inéditas, foto do bilhete e conferência do bolão não ganharam teste
  próprio da Quina. Foto e conferência do bolão têm testes gerais no projeto. As
  telas das quatro ficam para a Fase 5.
- `analisar()` não recusa dezena repetida ou fora de 1–80. Na tela isso não
  ocorre, porque a seleção é feita no volante. Não foi registrado como problema.

## 6. Atenção para quem corrigir

- Corrigir o QN-01 exige rever `lib/auditoria/mega-sena/imposto.test.ts`, que
  hoje confirma a regra do excedente.
- Corrigir o QN-02 quebra `lib/auditoria/lotofacil/simulador.test.ts:38`, que usa
  a Quina como exemplo de loteria sem tabela de preços. Trocar o exemplo.
- O preço do 2508 é incerto (R$ 0,50 ou R$ 0,75) e ficou fora dos testes.
