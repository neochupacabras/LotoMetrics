-- Fase 6: prova cruzada do QN-01 (só leitura). Bruto = % oficial da faixa x 43,79% da arrecadação.
SELECT l.codigo, c.numero, c.data_sorteio::text AS data, c.valor_arrecadado AS arrec, c.valor_estimado_proximo AS est, c.valor_acumulado_proximo AS acum,
       pf.faixa, pf.qtd_ganhadores AS g, pf.valor_premio AS v
FROM concurso c JOIN loteria l ON l.id=c.loteria_id JOIN premiacao_faixa pf ON pf.concurso_id=c.id
WHERE (l.codigo='megasena' AND c.numero BETWEEN 2820 AND 3099 AND pf.faixa IN (1,2,3))
   OR (l.codigo='quina' AND c.numero BETWEEN 6596 AND 7184 AND pf.faixa IN (1,2,3))
ORDER BY 1,2,7;
