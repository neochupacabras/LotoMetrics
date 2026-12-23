-- Consulta real de getAcumulos e getConcursosAcumulados (lib/queries.ts)
SELECT 'quina' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('quina' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('quina' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'quina')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'duplasena' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('duplasena' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('duplasena' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'duplasena')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'duplasena') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'duplasena')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'megasena' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('megasena' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('megasena' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'megasena')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'megasena') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'megasena')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'lotofacil' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('lotofacil' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('lotofacil' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'lotofacil')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'lotofacil') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'lotofacil')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'lotomania' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('lotomania' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('lotomania' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'lotomania')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'lotomania') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'lotomania')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'timemania' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('timemania' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('timemania' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'timemania')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'timemania') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'timemania')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'diadesorte' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('diadesorte' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('diadesorte' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'diadesorte')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'diadesorte') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'diadesorte')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'supersete' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('supersete' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('supersete' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'supersete')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'supersete') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'supersete')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x
UNION ALL
SELECT 'maismilionaria' AS loteria, COUNT(*) AS series, COUNT(*) FILTER (WHERE duracao >= 2) AS com_2_ou_mais, ROUND(AVG(duracao) FILTER (WHERE duracao >= 2), 3) AS media, MAX(duracao) AS maior,
      json_agg(json_build_array(concurso_inicio, concurso_fim, duracao)) FILTER (WHERE ('maismilionaria' = 'quina' AND concurso_fim BETWEEN 4994 AND 5007) OR ('maismilionaria' = 'duplasena' AND concurso_fim BETWEEN 1768 AND 1790)) AS trecho,
      (SELECT total FROM (SELECT COUNT(*) AS total
     FROM (
       SELECT c.id
       FROM concurso c
       JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
       WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'maismilionaria')
         AND NOT (pf.qtd_ganhadores > 0 OR NOT c.acumulado)
         AND c.numero > (
           SELECT COALESCE(MAX(c2.numero), 0)
           FROM concurso c2
           JOIN premiacao_faixa pf2 ON pf2.concurso_id = c2.id AND pf2.faixa = 1
           WHERE c2.loteria_id = (SELECT id FROM loteria WHERE codigo = 'maismilionaria') AND (pf2.qtd_ganhadores > 0 OR NOT c2.acumulado)
         )
     ) sub) t) AS sem_ganhador_agora
     FROM (
    WITH base AS (
      SELECT
        c.numero,
        c.data_sorteio,
        pf.qtd_ganhadores,
        pf.valor_premio,
        (pf.qtd_ganhadores > 0 OR NOT c.acumulado) AS fecha_serie,
        (l.codigo = 'megasena' AND (
          c.numero = ANY('{1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955}'::int[])
          OR (c.data_sorteio >= '2026-12-31' AND to_char(c.data_sorteio, 'MM-DD') = '12-31')
        )) AS virada
      FROM concurso c
      JOIN loteria l ON l.id = c.loteria_id
      JOIN premiacao_faixa pf ON pf.concurso_id = c.id AND pf.faixa = 1
      WHERE c.loteria_id = (SELECT id FROM loteria WHERE codigo = 'maismilionaria')
    ),
    dados AS (
      SELECT *,
        -- a série fecha com ganhador, numa Virada ou em outro especial que
        -- não acumula (sem ganhador, o prêmio vai para a faixa seguinte)
        LAG(fecha_serie OR virada, 1, true) OVER (ORDER BY numero) AS fechou_anterior
      FROM base
    ),
    grupos AS (
      SELECT *,
        SUM(CASE WHEN fechou_anterior THEN 1 ELSE 0 END) OVER (ORDER BY numero) AS gid
      FROM dados
    )
    SELECT
      MIN(numero)::int           AS concurso_inicio,
      MAX(numero)::int           AS concurso_fim,
      COUNT(*)::int              AS duracao,
      MAX(qtd_ganhadores)::int   AS ganhadores,
      ROUND(MAX(CASE WHEN qtd_ganhadores > 0 THEN valor_premio ELSE 0 END), 2) AS premio,
      MIN(data_sorteio)::text    AS data_inicio,
      MAX(data_sorteio)::text    AS data_fim,
      BOOL_OR(virada)            AS virada
    FROM grupos
    GROUP BY gid
    HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)
    ORDER BY concurso_fim
  ) x