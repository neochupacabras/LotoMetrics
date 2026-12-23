-- Consulta real de getContextoConcurso (lib/queries.ts)
SELECT 5002 AS concurso, x.* FROM (WITH f1 AS (
         SELECT c.numero, c.data_sorteio, pf.qtd_ganhadores, pf.valor_premio,
                (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie
         FROM concurso c
         JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
         WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina') AND c.numero <= 5002
       ),
       alvo AS (SELECT * FROM f1 WHERE numero = 5002),
       ultimo_fechamento AS (
         SELECT COALESCE(MAX(numero), 0) AS n
         FROM f1 WHERE fecha_serie AND numero < 5002
       )
       SELECT
         (SELECT COUNT(*) FROM f1
           WHERE qtd_ganhadores = 0 AND numero < 5002
             AND numero > (SELECT n FROM ultimo_fechamento))::int AS acumulados_antes,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio)::int AS maiores_historico,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio
             AND date_part('year', f1.data_sorteio) = date_part('year', alvo.data_sorteio))::int AS maiores_ano,
         (SELECT qtd_ganhadores FROM alvo) AS ganhadores_alvo) x
UNION ALL
SELECT 5003 AS concurso, x.* FROM (WITH f1 AS (
         SELECT c.numero, c.data_sorteio, pf.qtd_ganhadores, pf.valor_premio,
                (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie
         FROM concurso c
         JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
         WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina') AND c.numero <= 5003
       ),
       alvo AS (SELECT * FROM f1 WHERE numero = 5003),
       ultimo_fechamento AS (
         SELECT COALESCE(MAX(numero), 0) AS n
         FROM f1 WHERE fecha_serie AND numero < 5003
       )
       SELECT
         (SELECT COUNT(*) FROM f1
           WHERE qtd_ganhadores = 0 AND numero < 5003
             AND numero > (SELECT n FROM ultimo_fechamento))::int AS acumulados_antes,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio)::int AS maiores_historico,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio
             AND date_part('year', f1.data_sorteio) = date_part('year', alvo.data_sorteio))::int AS maiores_ano,
         (SELECT qtd_ganhadores FROM alvo) AS ganhadores_alvo) x
UNION ALL
SELECT 5004 AS concurso, x.* FROM (WITH f1 AS (
         SELECT c.numero, c.data_sorteio, pf.qtd_ganhadores, pf.valor_premio,
                (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie
         FROM concurso c
         JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
         WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina') AND c.numero <= 5004
       ),
       alvo AS (SELECT * FROM f1 WHERE numero = 5004),
       ultimo_fechamento AS (
         SELECT COALESCE(MAX(numero), 0) AS n
         FROM f1 WHERE fecha_serie AND numero < 5004
       )
       SELECT
         (SELECT COUNT(*) FROM f1
           WHERE qtd_ganhadores = 0 AND numero < 5004
             AND numero > (SELECT n FROM ultimo_fechamento))::int AS acumulados_antes,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio)::int AS maiores_historico,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio
             AND date_part('year', f1.data_sorteio) = date_part('year', alvo.data_sorteio))::int AS maiores_ano,
         (SELECT qtd_ganhadores FROM alvo) AS ganhadores_alvo) x
UNION ALL
SELECT 5007 AS concurso, x.* FROM (WITH f1 AS (
         SELECT c.numero, c.data_sorteio, pf.qtd_ganhadores, pf.valor_premio,
                (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie
         FROM concurso c
         JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
         WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina') AND c.numero <= 5007
       ),
       alvo AS (SELECT * FROM f1 WHERE numero = 5007),
       ultimo_fechamento AS (
         SELECT COALESCE(MAX(numero), 0) AS n
         FROM f1 WHERE fecha_serie AND numero < 5007
       )
       SELECT
         (SELECT COUNT(*) FROM f1
           WHERE qtd_ganhadores = 0 AND numero < 5007
             AND numero > (SELECT n FROM ultimo_fechamento))::int AS acumulados_antes,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio)::int AS maiores_historico,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio
             AND date_part('year', f1.data_sorteio) = date_part('year', alvo.data_sorteio))::int AS maiores_ano,
         (SELECT qtd_ganhadores FROM alvo) AS ganhadores_alvo) x
UNION ALL
SELECT 7150 AS concurso, x.* FROM (WITH f1 AS (
         SELECT c.numero, c.data_sorteio, pf.qtd_ganhadores, pf.valor_premio,
                (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie
         FROM concurso c
         JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
         WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina') AND c.numero <= 7150
       ),
       alvo AS (SELECT * FROM f1 WHERE numero = 7150),
       ultimo_fechamento AS (
         SELECT COALESCE(MAX(numero), 0) AS n
         FROM f1 WHERE fecha_serie AND numero < 7150
       )
       SELECT
         (SELECT COUNT(*) FROM f1
           WHERE qtd_ganhadores = 0 AND numero < 7150
             AND numero > (SELECT n FROM ultimo_fechamento))::int AS acumulados_antes,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio)::int AS maiores_historico,
         (SELECT COUNT(*) FROM f1, alvo
           WHERE alvo.qtd_ganhadores > 0 AND f1.qtd_ganhadores > 0
             AND f1.valor_premio > alvo.valor_premio
             AND date_part('year', f1.data_sorteio) = date_part('year', alvo.data_sorteio))::int AS maiores_ano,
         (SELECT qtd_ganhadores FROM alvo) AS ganhadores_alvo) x