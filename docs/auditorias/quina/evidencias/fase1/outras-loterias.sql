-- Mesma conta em outras loterias, para separar regra geral de caso da Quina: participacao de cada faixa na arrecadacao (%).
WITH x AS (SELECT l.codigo, c.numero, c.data_sorteio, p.faixa, 100*p.qtd_ganhadores*p.valor_premio/nullif(c.valor_arrecadado,0) s, p.valor_premio v
 FROM concurso c JOIN loteria l ON l.id=c.loteria_id JOIN premiacao_faixa p ON p.concurso_id=c.id
 WHERE l.codigo IN ('megasena','duplasena','timemania','diadesorte') AND c.data_sorteio>='2026-11-20' AND p.qtd_ganhadores>0 AND p.faixa>1)
SELECT codigo, faixa, CASE WHEN data_sorteio<'2026-12-13' THEN 'antes 13/12' ELSE 'desde 13/12' END periodo, count(*) n, round(min(s),3) mn, round(max(s),3) mx, min(v) vmin, max(v) vmax FROM x GROUP BY 1,2,3 ORDER BY 1,2,3;
