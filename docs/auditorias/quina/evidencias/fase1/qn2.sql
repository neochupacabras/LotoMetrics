WITH c AS (SELECT * FROM concurso WHERE loteria_id=(SELECT id FROM loteria WHERE codigo='quina'))
SELECT 'faixas' AS q, json_agg(x) j FROM (
  SELECT pf.faixa, pf.descricao_faixa, count(*) n, min(c.numero) de, max(c.numero) ate
  FROM c JOIN premiacao_faixa pf ON pf.concurso_id=c.id GROUP BY 1,2 ORDER BY 1,2) x
UNION ALL
SELECT 'nfaixas', json_agg(x) FROM (
  SELECT nf, count(*) n, min(numero) de, max(numero) ate FROM (
    SELECT c.numero, (SELECT count(*) FROM premiacao_faixa p WHERE p.concurso_id=c.id) nf FROM c) t GROUP BY nf) x
UNION ALL
SELECT 'lacunas', json_agg(x) FROM (SELECT g FROM generate_series(1,(SELECT max(numero) FROM c)) g WHERE NOT EXISTS (SELECT 1 FROM c WHERE numero=g) LIMIT 50) x
UNION ALL
SELECT 'por_ano', json_agg(x) FROM (
  SELECT extract(year FROM data_sorteio)::int ano, count(*) n,
   count(*) FILTER (WHERE extract(dow FROM data_sorteio)=0) dom,
   count(*) FILTER (WHERE extract(dow FROM data_sorteio)=1) seg,
   count(*) FILTER (WHERE extract(dow FROM data_sorteio)=2) ter,
   count(*) FILTER (WHERE extract(dow FROM data_sorteio)=3) qua,
   count(*) FILTER (WHERE extract(dow FROM data_sorteio)=4) qui,
   count(*) FILTER (WHERE extract(dow FROM data_sorteio)=5) sex,
   count(*) FILTER (WHERE extract(dow FROM data_sorteio)=6) sab
  FROM c GROUP BY 1 ORDER BY 1) x
UNION ALL
SELECT 'nulos', json_agg(x) FROM (
  SELECT count(*) FILTER (WHERE valor_arrecadado IS NULL OR valor_arrecadado=0) arrec_nulo,
         min(numero) FILTER (WHERE valor_arrecadado>0) primeira_arrec,
         max(numero) FILTER (WHERE valor_arrecadado IS NULL OR valor_arrecadado=0) ultima_nula,
         count(*) FILTER (WHERE dezenas_ordem_sorteio IS NULL) ordem_nula,
         count(*) FILTER (WHERE acumulado) acumulados,
         count(*) FILTER (WHERE valor_estimado_proximo IS NULL) est_nulo
  FROM c) x
UNION ALL
SELECT 'mesma_data', json_agg(x) FROM (SELECT data_sorteio::text d, array_agg(numero) ns FROM c GROUP BY data_sorteio HAVING count(*)>1) x
UNION ALL
SELECT 'acum_incoerente', json_agg(x) FROM (SELECT c.acumulado, (p.qtd_ganhadores>0) tem_g1, count(*) n, min(numero) de, max(numero) ate FROM c JOIN premiacao_faixa p ON p.concurso_id=c.id AND p.faixa=1 GROUP BY 1,2) x
UNION ALL
SELECT 'zero_faixas_menores', json_agg(x) FROM (SELECT p.faixa, count(*) n, min(c.numero) de, max(c.numero) ate FROM c JOIN premiacao_faixa p ON p.concurso_id=c.id WHERE p.faixa>1 AND p.qtd_ganhadores=0 GROUP BY 1) x;
