-- Mesmo teste na Mega-Sena e na Lotofácil entre 2015 e 2019: o desvio é geral ou só da Quina?
SELECT l.codigo, date_trunc('quarter', c.data_sorteio)::date AS trimestre, COUNT(*) AS n,
  COUNT(*) FILTER (WHERE MOD(c.valor_arrecadado, CASE l.codigo WHEN 'quina' THEN 1.5 WHEN 'megasena' THEN 3.5 ELSE 2 END) <> 0) AS nao_multiplos
FROM concurso c JOIN loteria l ON l.id = c.loteria_id
WHERE l.codigo IN ('quina','megasena','lotofacil') AND c.data_sorteio BETWEEN '2015-06-01' AND '2019-11-05' AND c.valor_arrecadado > 0
GROUP BY 1, 2 ORDER BY 2, 1;
