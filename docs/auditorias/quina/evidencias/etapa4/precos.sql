-- Preço por época da Quina: a arrecadação de cada concurso tem de ser múltipla
-- do preço, e o retorno médio usa esse preço. Compara com R$ 3,00 fixos.
WITH q AS (
  SELECT c.numero, c.valor_arrecadado AS arr,
    CASE WHEN c.numero = 7173 THEN 2.5 WHEN c.numero >= 6770 THEN 3 WHEN c.numero >= 6138 THEN 2.5
         WHEN c.numero >= 5119 THEN 2 WHEN c.numero >= 3796 THEN 1.5 WHEN c.numero >= 3486 THEN 1
         WHEN c.numero >= 2509 THEN 0.75 ELSE 0.5 END::numeric AS preco,
    (SELECT SUM(pf.valor_premio * CASE pf.faixa WHEN 1 THEN 1 WHEN 2 THEN 375 WHEN 3 THEN 27750 WHEN 4 THEN 675250 END) / 24040016
       FROM premiacao_faixa pf WHERE pf.concurso_id = c.id) AS esperado
  FROM concurso c JOIN loteria l ON l.id = c.loteria_id WHERE l.codigo = 'quina'
)
SELECT CASE WHEN numero < 2057 THEN 'antes de 2057' ELSE '2057 em diante' END AS periodo, preco, MIN(numero) AS de, MAX(numero) AS ate, COUNT(*) AS concursos,
  COUNT(*) FILTER (WHERE arr > 0) AS com_arrecadacao,
  COUNT(*) FILTER (WHERE arr > 0 AND MOD(arr, preco) <> 0) AS nao_multiplos,
  ROUND(100 * SUM(esperado) / SUM(preco), 2) AS retorno_epoca, ROUND(100 * SUM(esperado) / (3 * COUNT(*)), 2) AS retorno_3_reais,
  SUM(esperado) AS soma_esperado, SUM(preco) AS custo
FROM q GROUP BY 1, 2 ORDER BY 3;
