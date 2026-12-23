-- Etapa 2: números citados nos textos da Quina (somente leitura).
-- Desde 01/01/2024, Quina e Mega-Sena; prêmios fixados na aposta de R$ 3,00 (6770 em diante).
WITH b AS (
  SELECT l.codigo, c.numero, c.data_sorteio d, c.valor_arrecadado a, p.faixa, p.qtd_ganhadores g, p.valor_premio v
  FROM concurso c JOIN loteria l ON l.id = c.loteria_id JOIN premiacao_faixa p ON p.concurso_id = c.id
  WHERE l.codigo IN ('quina','megasena') AND p.faixa <= 4)
SELECT codigo, 'desde 2024' AS periodo, count(*) n,
  round(100.0 * avg((g = 0)::int), 1) AS pct_sem_ganhador,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY v) FILTER (WHERE g > 0) AS mediana,
  percentile_cont(0.1) WITHIN GROUP (ORDER BY v) FILTER (WHERE g > 0) AS p10,
  percentile_cont(0.9) WITHIN GROUP (ORDER BY v) FILTER (WHERE g > 0) AS p90,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY a) AS arrec_mediana
FROM b WHERE faixa = 1 AND d >= '2024-01-01' GROUP BY 1
UNION ALL
SELECT codigo, 'tudo', count(*), round(100.0 * avg((g = 0)::int), 1), NULL, NULL, NULL, NULL
FROM b WHERE faixa = 1 GROUP BY 1
UNION ALL
SELECT codigo, 'faixa ' || faixa || ' a R$ 3', count(*), NULL,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY v), percentile_cont(0.1) WITHIN GROUP (ORDER BY v),
  percentile_cont(0.9) WITHIN GROUP (ORDER BY v), NULL
FROM b WHERE codigo = 'quina' AND faixa > 1 AND numero >= 6770 AND g > 0 GROUP BY codigo, faixa ORDER BY 1, 2;
