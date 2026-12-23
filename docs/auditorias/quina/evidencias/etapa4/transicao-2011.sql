SELECT c.numero, c.data_sorteio::date AS data, c.valor_arrecadado AS arr, MOD(c.valor_arrecadado, 0.5) AS resto_050, MOD(c.valor_arrecadado, 0.75) AS resto_075
FROM concurso c JOIN loteria l ON l.id = c.loteria_id WHERE l.codigo = 'quina' AND c.numero BETWEEN 2504 AND 2512 ORDER BY 1;
