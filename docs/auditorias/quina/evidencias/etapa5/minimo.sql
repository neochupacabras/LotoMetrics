-- Acumulado informado maior que a estimativa, nas 9 loterias, e o que o concurso seguinte pagou.
SELECT l.codigo, c.numero, c.data_sorteio::date::text AS data, c.acumulado, c.valor_acumulado_proximo::float8 AS acum, c.valor_estimado_proximo::float8 AS est,
  p.qtd_ganhadores AS g_prox, p.valor_premio::float8 AS premio_prox, (p.qtd_ganhadores*p.valor_premio)::float8 AS total_prox, count(*) OVER (PARTITION BY l.codigo) AS n
FROM concurso c JOIN loteria l ON l.id=c.loteria_id
LEFT JOIN concurso d ON d.loteria_id=c.loteria_id AND d.numero=c.numero+1 LEFT JOIN premiacao_faixa p ON p.concurso_id=d.id AND p.faixa=1
WHERE c.valor_estimado_proximo>0 AND c.valor_acumulado_proximo>c.valor_estimado_proximo ORDER BY l.codigo, c.numero DESC;
