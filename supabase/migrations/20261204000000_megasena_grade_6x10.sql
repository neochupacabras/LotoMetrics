-- Mega-Sena: o volante oficial tem 6 linhas × 10 colunas (01 a 10 na
-- primeira linha, 51 a 60 na última), e não 10 linhas × 6 colunas.
-- Confirmado com um volante físico em 04/12/2026 (auditoria da Mega-Sena,
-- MS-06, Etapa 0.1 do plano de correção).
--
-- grid_colunas define a moldura e o centro, as linhas e as colunas
-- (fn_zona_da_dezena, fn_linha_da_dezena, fn_coluna_da_dezena e as funções
-- de tabela que as usam), o desenho do heatmap e os critérios de moldura
-- do Analisador, Destaques e Equilíbrio. Nada é apagado: as tabelas são
-- calculadas na hora a partir desse valor.
--
-- Efeito: a moldura continua com 28 dezenas e o centro com 32, mas o
-- conjunto muda (moldura 6×10: 01–11, 20, 21, 30, 31, 40, 41, 50–60). As
-- tabelas de linhas e colunas trocam de forma (6 linhas de 10 dezenas e
-- 10 colunas de 6).
--
-- Antes da correção (produção, 04/12/2026, só leitura): megasena com
-- grid_colunas = 6; as outras loterias não mudam.

UPDATE public.loteria
SET grid_colunas = 10
WHERE codigo = 'megasena' AND grid_colunas = 6;
