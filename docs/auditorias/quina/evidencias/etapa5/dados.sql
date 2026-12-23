-- Concursos da Quina para o teste histórico da projeção (só leitura).
SELECT c.numero, c.data_sorteio::date::text AS data, c.data_proximo_concurso::date::text AS data_prox, c.acumulado, c.valor_arrecadado::float8 AS arrec,
  c.valor_acumulado_proximo::float8 AS acum_prox, c.valor_estimado_proximo::float8 AS est_prox, pf.qtd_ganhadores AS g
FROM concurso c JOIN loteria l ON l.id = c.loteria_id JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
WHERE l.codigo = 'quina' AND c.numero >= 3000 ORDER BY 1;
