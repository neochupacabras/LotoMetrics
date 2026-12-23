-- Onde a arrecadação não é múltipla do preço da época (a partir do 3796).
WITH q AS (
  SELECT c.numero, c.data_sorteio::date AS data, c.valor_arrecadado AS arr,
    CASE WHEN c.numero = 7173 THEN 2.5 WHEN c.numero >= 6770 THEN 3 WHEN c.numero >= 6138 THEN 2.5 WHEN c.numero >= 5119 THEN 2 ELSE 1.5 END::numeric AS preco
  FROM concurso c JOIN loteria l ON l.id = c.loteria_id WHERE l.codigo = 'quina' AND c.numero >= 3796
), n AS (
  SELECT *, numero - ROW_NUMBER() OVER (PARTITION BY preco ORDER BY numero) AS ilha FROM q WHERE MOD(arr, preco) <> 0
)
SELECT preco, MIN(numero) AS de, MAX(numero) AS ate, MIN(data) AS data_de, MAX(data) AS data_ate, COUNT(*) AS n,
  COUNT(*) FILTER (WHERE MOD(arr, 0.5) = 0) AS mult_050, COUNT(*) FILTER (WHERE MOD(arr, 1) = 0) AS mult_100, COUNT(*) FILTER (WHERE MOD(arr, 2) = 0) AS mult_200,
  MIN(arr) AS exemplo
FROM n GROUP BY preco, ilha ORDER BY 2;
