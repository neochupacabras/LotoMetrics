# 11 — Correção da grade do volante (Etapas 0.1 e 3.4)

04/12/2026, branch `fix/mega-sena-grade` (a partir de
`fix/mega-sena-calculos`). Etapas 0.1 e 3.4 do `07-plano-de-correcao.md`.

## Etapa 0.1 — fonte

Imagem de um volante físico da Mega-Sena enviada pelo usuário: 6 linhas ×
10 colunas, 01 a 10 na primeira linha e 51 a 60 na última. Bate com a
imagem oficial em baixa resolução e com o seletor de números do próprio
site (Fase 5). O banco de produção tinha `grid_colunas = 6` (consulta só
de leitura, 04/12/2026); as outras 8 loterias não mudam.

## O que mudou

| Item | Problema | Antes | Depois | Prova |
|---|---|---|---|---|
| 3.4 | MS-06 | Banco com `grid_colunas = 6`: moldura/centro, linhas/colunas, heatmap, Analisador, Destaques e Equilíbrio na grade 10×6; artigos e Quiz descrevendo "10 linhas por 6 colunas" | Migration `supabase/migrations/20261204000000_megasena_grade_6x10.sql` (`UPDATE loteria SET grid_colunas = 10 WHERE codigo = 'megasena' AND grid_colunas = 6`). Todo o resto já lia a grade do banco (funções `fn_*_da_dezena`, `lib/classificacao.ts`, `lib/analisador.ts`, heatmap). Artigos `dicas/linhas-colunas` e `dicas/moldura-centro` e o Quiz reescritos para 6×10 | `it.todo` "MS-06" → 2 testes em `probabilidades.test.ts` (migration; moldura = `MOLDURA_6X10`, linha 1 = 01–10, coluna 1 = 01, 11, …, 51; o jogo 10-20-30-35-40-48 passa de 2 para 4 na borda); `textos.test.ts` impede "10 linhas por 6" de voltar |
| — | MS-42 (novo) | Artigo de linhas e colunas: grupo de 10 dezenas sem nenhuma sorteada em 11,7% | 31,7% = C(50,6)/C(60,6). A tabela também trocou as colunas de lugar (linha = 10 dezenas, média 1,0; coluna = 6 dezenas, média 0,6, vazia em 51,6%); a frase "uma linha inteira (6 dezenas)" virou "uma coluna inteira", 1 em ~5 milhões de sorteios | `textos.test.ts` |

O artigo de moldura e centro não muda de números: as duas grades têm 28
dezenas na moldura e 32 no centro, então a distribuição esperada (3/3 em
32,46% etc.) é a mesma.

## Tabelas com os dados de produção (até o concurso 3094, só leitura)

Calculadas com as mesmas funções SQL, passando 10 colunas:

- **Moldura/centro**: 8.618 dezenas na moldura (46,42%) e 9.946 no centro;
  esperado 46,67%. Na grade antiga eram 8.597 (46,31%).
- **Linhas** (6, de 10 dezenas): 3.133, 3.054, 3.025, 3.169, 3.116, 3.067;
  esperado 3.094 cada; a maior (linha 4) fica a +1,5 desvio-padrão.
- **Colunas** (10, de 6 dezenas): 1.804, 1.838, 1.935, 1.913, 1.809, 1.844,
  1.879, 1.843, 1.809, 1.890; esperado 1.856,4; a maior (coluna 3) fica a
  +2,0 desvios-padrão — normal para a maior de 10.

## Para ir ao ar

1. Aplicar a migration em produção (é um `UPDATE` de uma linha, sem apagar
   nada; não foi aplicada nesta etapa).
2. A tabela `loteria` fica em `unstable_cache` com a tag `loterias` (até
   24 h): rodar `/api/revalidar` depois da migration, ou esperar a próxima
   importação, que já revalida essa tag.
3. Os valores das tabelas de moldura, linhas e colunas da Mega-Sena mudam
   para os números acima; o heatmap passa a ter 10 colunas.

## Limites

- Não deu para ver as telas no servidor local: o Postgres local está
  parado e só sobe com permissão de administrador. A conferência foi pelos
  testes e pelas tabelas recalculadas em produção.
- O seletor de números (Fechamentos, Analisador, Simulador) já desenhava
  6×10 e não mudou.
