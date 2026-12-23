-- O acumulado informado se confirma no concurso seguinte? (e um concurso regular vizinho, para comparar)
SELECT l.codigo, c.numero, c.data_sorteio::date::text AS data, p.qtd_ganhadores AS g, p.valor_premio::float8 AS premio, c.valor_acumulado_proximo::float8 AS acum_prox, c.valor_estimado_proximo::float8 AS est_prox, c.valor_arrecadado::float8 AS arrec
FROM concurso c JOIN loteria l ON l.id=c.loteria_id JOIN premiacao_faixa p ON p.concurso_id=c.id AND p.faixa=1
WHERE (l.codigo='quina' AND (c.numero BETWEEN 4987 AND 4991 OR c.numero BETWEEN 7157 AND 7162 OR c.numero BETWEEN 7170 AND 7175)) OR (l.codigo='megasena' AND c.numero BETWEEN 3000 AND 3005) ORDER BY 1,2;
