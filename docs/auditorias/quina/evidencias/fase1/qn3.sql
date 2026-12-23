-- São João (junho): concurso de maior arrecadação de cada junho; Quina Friday 7173 e vizinhos; últimos concursos
WITH c AS (SELECT * FROM concurso WHERE loteria_id=(SELECT id FROM loteria WHERE codigo='quina'))
SELECT 'junho' q, json_agg(x) j FROM (
 SELECT DISTINCT ON (extract(year FROM data_sorteio)) numero, data_sorteio::text d, acumulado, valor_arrecadado arr,
  (SELECT qtd_ganhadores FROM premiacao_faixa p WHERE p.concurso_id=c.id AND faixa=1) g1,
  (SELECT valor_premio FROM premiacao_faixa p WHERE p.concurso_id=c.id AND faixa=1) v1
 FROM c WHERE extract(month FROM data_sorteio)=6 AND valor_arrecadado>0
 ORDER BY extract(year FROM data_sorteio), valor_arrecadado DESC) x
UNION ALL
SELECT 'friday', json_agg(x) FROM (
 SELECT numero, data_sorteio::text d, acumulado, valor_arrecadado arr, valor_estimado_proximo est,
  (SELECT json_agg(json_build_array(p.faixa,p.qtd_ganhadores,p.valor_premio) ORDER BY p.faixa) FROM premiacao_faixa p WHERE p.concurso_id=c.id) pf
 FROM c WHERE numero BETWEEN 7168 AND 7178 ORDER BY numero) x
UNION ALL
SELECT 'ultimos', json_agg(x) FROM (
 SELECT numero, data_sorteio::text d, dezenas, acumulado, valor_arrecadado arr FROM c ORDER BY numero DESC LIMIT 4) x;
