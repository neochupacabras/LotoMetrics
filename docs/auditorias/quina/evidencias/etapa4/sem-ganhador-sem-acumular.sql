-- Concursos sem ganhador na faixa 1 que o banco marca como "não acumulou".
SELECT l.codigo, c.numero, c.data_sorteio::date AS data, c.acumulado,
       (SELECT json_object_agg(pf.faixa, pf.qtd_ganhadores || ' x ' || pf.valor_premio) FROM premiacao_faixa pf WHERE pf.concurso_id = c.id) AS faixas,
       (SELECT json_agg(json_build_array(v.numero, v.data_sorteio::date, v.acumulado, p.qtd_ganhadores, p.valor_premio) ORDER BY v.numero)
          FROM concurso v JOIN premiacao_faixa p ON p.concurso_id = v.id AND p.faixa = 1
         WHERE v.loteria_id = c.loteria_id AND v.numero BETWEEN c.numero - 10 AND c.numero + 6) AS vizinhos
FROM concurso c JOIN loteria l ON l.id = c.loteria_id
JOIN premiacao_faixa f1 ON f1.concurso_id = c.id AND f1.faixa = 1
WHERE f1.qtd_ganhadores = 0 AND NOT c.acumulado
ORDER BY 1, 2;
