-- So leitura. O repasse caiu em todas as loterias em 13/12/2026?
-- Para cada faixa isenta de IR (premio < 2.428,80) e de rateio: total pago / arrecadacao,
-- antes (15/11 a 12/12) e depois (13/12 em diante). 41,68/43,79 = 0,952.
-- Lotofacil: (premios fixos + 14 acertos / 13%) / arrecadacao = repasse direto.
WITH b AS (
  SELECT l.codigo, c.numero, c.data_sorteio >= '2026-12-13' AS depois, c.valor_arrecadado AS arr, c.id
  FROM concurso c JOIN loteria l ON l.id = c.loteria_id
  WHERE c.data_sorteio >= '2026-11-15' AND c.valor_arrecadado > 0
), f AS (
  SELECT b.codigo, b.depois, b.numero, p.faixa, p.qtd_ganhadores * p.valor_premio / b.arr AS razao
  FROM b JOIN premiacao_faixa p ON p.concurso_id = b.id
  WHERE p.qtd_ganhadores >= 20 AND p.valor_premio < 2428.80 AND b.codigo <> 'lotofacil'
  UNION ALL
  SELECT b.codigo, b.depois, b.numero, 0,
    (SUM(p.qtd_ganhadores*p.valor_premio) FILTER (WHERE p.faixa >= 3)
     + SUM(p.qtd_ganhadores*p.valor_premio) FILTER (WHERE p.faixa = 2)/0.13)/MAX(b.arr)
  FROM b JOIN premiacao_faixa p ON p.concurso_id = b.id
  WHERE b.codigo = 'lotofacil' GROUP BY 1,2,3
)
SELECT codigo, faixa,
  COUNT(*) FILTER (WHERE NOT depois) AS n_antes, COUNT(*) FILTER (WHERE depois) AS n_depois,
  ROUND(100*percentile_cont(0.5) WITHIN GROUP (ORDER BY razao) FILTER (WHERE NOT depois)::numeric, 3) AS pct_antes,
  ROUND(100*percentile_cont(0.5) WITHIN GROUP (ORDER BY razao) FILTER (WHERE depois)::numeric, 3) AS pct_depois
FROM f GROUP BY 1,2 ORDER BY 1,2;
