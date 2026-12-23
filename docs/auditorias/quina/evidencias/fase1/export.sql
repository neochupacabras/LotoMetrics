SELECT json_agg(json_build_array(c.numero, c.data_sorteio::text, c.valor_arrecadado, c.acumulado, c.valor_acumulado_proximo, c.valor_estimado_proximo,
 (SELECT json_agg(json_build_array(p.faixa,p.qtd_ganhadores,p.valor_premio) ORDER BY p.faixa) FROM premiacao_faixa p WHERE p.concurso_id=c.id)) ORDER BY c.numero) j
FROM concurso c WHERE c.loteria_id=(SELECT id FROM loteria WHERE codigo='quina');
