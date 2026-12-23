-- So leitura. Arrecadacao e estimativa zeradas ou nulas; faixas com 0 ganhadores e R$ 0 em todo um trecho;
-- especiais sem ganhador e sem acumular, por loteria.
SELECT l.codigo, COUNT(*) AS concursos,
  COUNT(*) FILTER (WHERE COALESCE(c.valor_arrecadado,0)=0) AS sem_arrecadacao,
  MAX(c.numero) FILTER (WHERE COALESCE(c.valor_arrecadado,0)=0) AS ultimo_sem_arrecadacao,
  COUNT(*) FILTER (WHERE COALESCE(c.valor_estimado_proximo,0)=0) AS sem_estimativa,
  MAX(c.numero) FILTER (WHERE COALESCE(c.valor_estimado_proximo,0)=0) AS ultimo_sem_estimativa,
  COUNT(*) FILTER (WHERE NOT c.acumulado AND f1.qtd_ganhadores = 0) AS sem_ganhador_sem_acumular,
  COUNT(*) FILTER (WHERE c.acumulado AND f1.qtd_ganhadores > 0) AS acumulado_com_ganhador
FROM concurso c JOIN loteria l ON l.id=c.loteria_id
LEFT JOIN premiacao_faixa f1 ON f1.concurso_id=c.id AND f1.faixa=1
GROUP BY 1 ORDER BY 1;
