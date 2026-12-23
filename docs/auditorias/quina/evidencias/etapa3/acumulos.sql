-- So leitura. Series ate sair um ganhador, por loteria: total, com 1 sorteio
-- (sem acumulo) e com 2 ou mais (a tela Acumulos). A Virada fecha a serie da Mega-Sena.
WITH base AS (
  SELECT l.codigo, c.numero, pf.qtd_ganhadores AS g, pf.valor_premio AS v,
    (l.codigo='megasena' AND to_char(c.data_sorteio,'MM-DD')='12-31' AND c.data_sorteio>='2009-01-01') AS virada
  FROM concurso c JOIN loteria l ON l.id=c.loteria_id
  JOIN premiacao_faixa pf ON pf.concurso_id=c.id AND pf.faixa=1
), d AS (SELECT *, LAG(g>0 OR virada,1,true) OVER (PARTITION BY codigo ORDER BY numero) AS f FROM base),
s AS (SELECT *, SUM(f::int) OVER (PARTITION BY codigo ORDER BY numero) AS gid FROM d),
t AS (SELECT codigo, gid, COUNT(*) AS n, MAX(v) FILTER (WHERE g>0) AS premio FROM s GROUP BY 1,2 HAVING MAX(g)>0 OR BOOL_OR(virada))
SELECT codigo, COUNT(*) AS series, COUNT(*) FILTER (WHERE n=1) AS com_1, COUNT(*) FILTER (WHERE n>=2) AS acumulos,
  ROUND(AVG(n) FILTER (WHERE n>=2),2) AS media, MAX(n) AS maior,
  ROUND(MAX(premio)) AS maior_premio, ROUND(MAX(premio) FILTER (WHERE n>=2)) AS maior_premio_acumulos
FROM t GROUP BY 1 ORDER BY 1;
