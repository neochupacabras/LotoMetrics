-- Preço pela identidade: a faixa 4 (duque) e as demais têm rateio fixo; ganhadores esperados do duque / p = apostas.
-- apostas_est = ganhadores_duque * 35,98...; preco_est = arrecadacao / apostas_est. Mediana por janela de 50 concursos.
WITH c AS (SELECT * FROM concurso WHERE loteria_id=(SELECT id FROM loteria WHERE codigo='quina') AND valor_arrecadado>0),
f AS (SELECT c.numero, c.data_sorteio, c.valor_arrecadado a, min(p.faixa) FILTER (WHERE p.descricao_faixa LIKE '2%') fx2,
 sum(p.qtd_ganhadores) FILTER (WHERE p.descricao_faixa LIKE '2%') g2, sum(p.qtd_ganhadores) FILTER (WHERE p.descricao_faixa LIKE '3%') g3
 FROM c JOIN premiacao_faixa p ON p.concurso_id=c.id GROUP BY 1,2,3)
SELECT (numero/50)*50 janela, min(data_sorteio)::text de, count(*) n,
 round((percentile_cont(0.5) WITHIN GROUP (ORDER BY a/nullif(g3*865.98,0)))::numeric,3) preco_terno,
 round((percentile_cont(0.5) WITHIN GROUP (ORDER BY a/nullif(g2*35.627,0)))::numeric,3) preco_duque,
 round((percentile_cont(0.5) WITHIN GROUP (ORDER BY a))::numeric) arr_mediana
FROM f GROUP BY 1 ORDER BY 1;
