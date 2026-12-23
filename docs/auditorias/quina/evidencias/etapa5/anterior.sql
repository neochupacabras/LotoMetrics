-- Mesma consulta de getConcursoAnteriorParaProjecao, para o anterior a 3 especiais (só leitura).
SELECT a.numero, a.valor_arrecadado::float8 AS arrec,
  (SELECT COUNT(*) FROM concurso c WHERE c.loteria_id=a.loteria_id AND c.numero<a.numero AND c.numero>(
     SELECT COALESCE(MAX(c2.numero),0) FROM concurso c2 JOIN premiacao_faixa pf2 ON pf2.concurso_id=c2.id AND pf2.faixa=1
     WHERE c2.loteria_id=a.loteria_id AND c2.numero<a.numero AND (pf2.qtd_ganhadores>0 OR NOT c2.acumulado))) AS acumulados_antes
FROM concurso a JOIN loteria l ON l.id=a.loteria_id WHERE l.codigo='quina' AND a.numero IN (7172,7050,5001) ORDER BY 1;
