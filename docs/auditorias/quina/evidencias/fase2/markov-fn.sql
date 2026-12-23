select n.nspname, p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.proname ilike '%transic%' or p.proname ilike '%markov%';
