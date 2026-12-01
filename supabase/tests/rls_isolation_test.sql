-- TESTE DE ISOLAMENTO DA RLS
-- Executar inteiro no SQL Editor, com o papel padrão (postgres).
-- O script SEMPRE termina com um "erro" que traz o resultado
-- e desfaz todos os dados de teste.
DO $test$
DECLARE
    -- u1 = owner A | u2 = admin A | u3 = owner B | u4 = sem empresa
    u1 CONSTANT UUID := 'f1000000-0000-4000-8000-000000000001';
    u2 CONSTANT UUID := 'f1000000-0000-4000-8000-000000000002';
    u3 CONSTANT UUID := 'f1000000-0000-4000-8000-000000000003';
    u4 CONSTANT UUID := 'f1000000-0000-4000-8000-000000000004';
    t RECORD;
    v_sql TEXT;
    v_got TEXT;
    v_total INTEGER := 0;
    v_failed INTEGER := 0;
    v_report TEXT := '';
BEGIN
    INSERT INTO auth.users (id, email)
    SELECT u, u::TEXT || '@rls-test.invalid'
    FROM unnest(ARRAY[u1, u2, u3, u4]) AS u;

    -- who: NULL = postgres | 'anon' = visitante | uuid = usuário autenticado
    -- expected: valor retornado, ou '!texto' para um erro esperado
    CREATE TEMP TABLE rls_tests (
        ord SERIAL, label TEXT, who TEXT, query TEXT, expected TEXT
    ) ON COMMIT DROP;

    -- ESTRUTURA
    INSERT INTO rls_tests (label, who, query, expected) VALUES
    ('RLS ativa nas 8 tabelas', NULL, $q$SELECT count(*) FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relrowsecurity AND relname IN ('companies','company_members','company_invites','products','tech_data_sheets','item_details','menus','menu_items')$q$, '8'),
    ('22 policies', NULL, $q$SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename IN ('companies','company_members','company_invites','products','tech_data_sheets','item_details','menus','menu_items')$q$, '22'),
    ('RPCs sem p_company_id', NULL, $q$SELECT count(*) FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND 'p_company_id' = ANY(proargnames)$q$, '0'),
    ('sem policy temporária', NULL, $q$SELECT count(*) FROM pg_policies WHERE policyname = 'temporary_dev_access'$q$, '0'),
    ('anon sem privilégios', NULL, $q$SELECT count(*) FROM information_schema.role_table_grants WHERE table_schema = 'public' AND grantee = 'anon' AND table_name IN ('companies','company_members','company_invites','products','tech_data_sheets','item_details','menus','menu_items')$q$, '0');

    -- EMPRESAS (RPC create_company)
    INSERT INTO rls_tests (label, who, query, expected) VALUES
    ('A cria empresa', u1, $q$SELECT (public.create_company('RLS Teste A', 'ZR.LST.EST/A001-03') IS NOT NULL)::text$q$, 'true'),
    ('B cria empresa', u3, $q$SELECT (public.create_company('RLS Teste B', 'ZR.LST.EST/B001-67') IS NOT NULL)::text$q$, 'true'),
    ('segunda empresa bloqueada', u1, $q$SELECT public.create_company('Outra', 'ZR.LST.EST/B001-67')$q$, '!ZC004'),
    ('CNPJ repetido', u4, $q$SELECT public.create_company('Outra', 'ZR.LST.EST/A001-03')$q$, '!ZC005'),
    ('CNPJ inválido', u4, $q$SELECT public.create_company('Outra', '00.000.000/0000-00')$q$, '!ZC003');

    -- CONVITES
    INSERT INTO rls_tests (label, who, query, expected) VALUES
    ('owner gera convite', u1, $q$SELECT (public.create_company_invite() IS NOT NULL)::text$q$, 'true'),
    ('convidado aceita', u2, $q$SELECT public.accept_company_invite('{CODE}') -> 'membership' ->> 'role'$q$, 'admin'),
    ('convite já usado', u4, $q$SELECT public.accept_company_invite('{USED}')$q$, '!ZC008'),
    ('convite inexistente', u4, $q$SELECT public.accept_company_invite('XXXXXXXXXX')$q$, '!ZC007'),
    ('admin não gera convite', u2, $q$SELECT public.create_company_invite()$q$, '!ZC006'),
    ('admin não lista convites', u2, $q$SELECT public.list_company_invites()$q$, '!ZC006'),
    ('sem empresa não gera convite', u4, $q$SELECT public.create_company_invite()$q$, '!ZC006'),
    ('owner gera 2º convite', u1, $q$SELECT (public.create_company_invite() IS NOT NULL)::text$q$, 'true'),
    ('owner lista convites', u1, $q$SELECT jsonb_array_length(public.list_company_invites())$q$, '1'),
    ('B não vê convites de A', u3, $q$SELECT jsonb_array_length(public.list_company_invites())$q$, '0'),
    ('B não cancela convite de A', u3, $q$SELECT public.cancel_company_invite('{INV}')$q$, '!ZC007'),
    ('expira convite (preparo)', NULL, $q$WITH x AS (UPDATE public.company_invites SET expires_at = now() - interval '1 day' WHERE id = '{INV}' RETURNING 1) SELECT count(*) FROM x$q$, '1'),
    ('convite expirado', u4, $q$SELECT public.accept_company_invite('{CODE}')$q$, '!ZC009'),
    ('owner cancela convite', u1, $q$SELECT (public.cancel_company_invite('{INV}') IS NOT NULL)::text$q$, 'true');

    -- DADOS DA EMPRESA B (alvo dos testes cruzados)
    INSERT INTO rls_tests (label, who, query, expected) VALUES
    ('B cria produto', u3, $q$WITH x AS (INSERT INTO public.products (id, company_id, name, unit, cost, category) VALUES ('f2000000-0000-4000-8000-000000000003', '{B}', 'RLS produto B', 'KG', 1, 'SECOS') RETURNING 1) SELECT count(*) FROM x$q$, '1'),
    ('B cria ficha', u3, $q$SELECT (public.create_complete_tech_data_sheet('RLS ficha B', 1, 'KG', 1, 'SUCO', '', '[{"product_id":"f2000000-0000-4000-8000-000000000003","quantity":1}]') IS NOT NULL)::text$q$, 'true'),
    ('B cria cardápio', u3, $q$SELECT (public.create_complete_menu('RLS menu B', 'SEGUNDA', '[{"tech_data_sheet_id":"{BF}","portions_predicted":1}]') IS NOT NULL)::text$q$, 'true');

    -- CRUD DO OWNER E DO ADMIN DE A
    INSERT INTO rls_tests (label, who, query, expected)
    SELECT m.name || ': ' || c.label, m.id::TEXT,
           replace(replace(c.query, '{N}', m.name), '{P}', m.product), c.expected
    FROM (VALUES
        (1, 'owner', u1, 'f2000000-0000-4000-8000-000000000001'),
        (2, 'admin', u2, 'f2000000-0000-4000-8000-000000000002')
    ) AS m(seq, name, id, product)
    CROSS JOIN (VALUES
        (1, 'cria produto', $q$WITH x AS (INSERT INTO public.products (id, name, unit, cost, category) VALUES ('{P}', 'RLS {N}', 'KG', 1, 'SECOS') RETURNING company_id) SELECT (company_id = '{A}')::text FROM x$q$, 'true'),
        (2, 'edita produto', $q$WITH x AS (UPDATE public.products SET cost = 2 WHERE id = '{P}' RETURNING 1) SELECT count(*) FROM x$q$, '1'),
        (3, 'cria ficha', $q$SELECT (public.create_complete_tech_data_sheet('RLS ficha {N}', 1, 'KG', 1, 'SUCO', '', '[{"product_id":"{P}","quantity":1}]') IS NOT NULL)::text$q$, 'true'),
        (4, 'edita ficha', $q$SELECT (public.update_complete_tech_data_sheet((SELECT id FROM public.tech_data_sheets WHERE name = 'RLS ficha {N}'), 'RLS ficha {N}', 2, 'KG', 1, 'SUCO', '', '[{"product_id":"{P}","quantity":3}]') IS NOT NULL)::text$q$, 'true'),
        (5, 'cria cardápio', $q$SELECT (public.create_complete_menu('RLS menu {N}', 'SEGUNDA', jsonb_build_array(jsonb_build_object('tech_data_sheet_id', (SELECT id FROM public.tech_data_sheets WHERE name = 'RLS ficha {N}'), 'portions_predicted', 1))) IS NOT NULL)::text$q$, 'true'),
        (6, 'edita cardápio', $q$SELECT (public.update_complete_menu((SELECT id FROM public.menus WHERE name = 'RLS menu {N}'), 'RLS menu {N}', 'SEXTA', jsonb_build_array(jsonb_build_object('tech_data_sheet_id', (SELECT id FROM public.tech_data_sheets WHERE name = 'RLS ficha {N}'), 'portions_predicted', 5))) IS NOT NULL)::text$q$, 'true'),
        (7, 'produto em uso', $q$DELETE FROM public.products WHERE id = '{P}'$q$, '!23503'),
        (8, 'exclui cardápio', $q$WITH x AS (DELETE FROM public.menus WHERE name = 'RLS menu {N}' RETURNING 1) SELECT count(*) FROM x$q$, '1'),
        (9, 'exclui ficha', $q$WITH x AS (DELETE FROM public.tech_data_sheets WHERE name = 'RLS ficha {N}' RETURNING 1) SELECT count(*) FROM x$q$, '1'),
        (10, 'não move produto para B', $q$UPDATE public.products SET company_id = '{B}' WHERE id = '{P}'$q$, '!row-level security'),
        (11, 'exclui produto', $q$WITH x AS (DELETE FROM public.products WHERE id = '{P}' RETURNING 1) SELECT count(*) FROM x$q$, '1'),
        (12, 'vê só a própria empresa', $q$SELECT string_agg(name, ',') FROM public.companies$q$, 'RLS Teste A'),
        (13, 'vê só o próprio vínculo', $q$SELECT count(*) FROM public.company_members$q$, '1')
    ) AS c(seq, label, query, expected)
    ORDER BY m.seq, c.seq;

    -- ACESSO CRUZADO: A CONTRA B
    INSERT INTO rls_tests (label, who, query, expected)
    SELECT m.name || ': ' || a.action || ' B em ' || tb, m.id::TEXT,
           replace(a.query, '{T}', tb), '0'
    FROM (VALUES ('owner', u1), ('admin', u2)) AS m(name, id)
    CROSS JOIN unnest(ARRAY['products','tech_data_sheets','item_details','menus','menu_items']) AS tb
    CROSS JOIN (VALUES
        ('lê', $q$SELECT count(*) FROM public.{T} WHERE company_id = '{B}'$q$),
        ('edita', $q$WITH x AS (UPDATE public.{T} SET company_id = company_id WHERE company_id = '{B}' RETURNING 1) SELECT count(*) FROM x$q$),
        ('exclui', $q$WITH x AS (DELETE FROM public.{T} WHERE company_id = '{B}' RETURNING 1) SELECT count(*) FROM x$q$)
    ) AS a(action, query);

    INSERT INTO rls_tests (label, who, query, expected)
    SELECT m.name || ': ' || c.label, m.id::TEXT, c.query, c.expected
    FROM (VALUES ('owner', u1), ('admin', u2)) AS m(name, id)
    CROSS JOIN (VALUES
        ('insere produto em B', $q$INSERT INTO public.products (company_id, name, unit, cost, category) VALUES ('{B}', 'invasor', 'KG', 1, 'SECOS')$q$, '!row-level security'),
        ('insere ficha em B', $q$INSERT INTO public.tech_data_sheets (company_id, name, yield, yield_unit, prep_time, category) VALUES ('{B}', 'invasor', 1, 'KG', 1, 'SUCO')$q$, '!row-level security'),
        ('insere ingrediente em B', $q$INSERT INTO public.item_details (company_id, product_id, tech_data_sheet_id, quantity) VALUES ('{B}', 'f2000000-0000-4000-8000-000000000003', '{BF}', 1)$q$, '!row-level security'),
        ('insere cardápio em B', $q$INSERT INTO public.menus (company_id, name, week_day) VALUES ('{B}', 'invasor', 'SEGUNDA')$q$, '!row-level security'),
        ('insere item de cardápio em B', $q$INSERT INTO public.menu_items (company_id, tech_data_sheet_id, menu_id, portions_predicted) VALUES ('{B}', '{BF}', '{BM}', 1)$q$, '!row-level security'),
        ('RPC edita ficha de B', $q$SELECT public.update_complete_tech_data_sheet('{BF}', 'invasor', 1, 'KG', 1, 'SUCO', '', '[{"product_id":"f2000000-0000-4000-8000-000000000003","quantity":9}]')$q$, '!P0001'),
        ('RPC edita cardápio de B', $q$SELECT public.update_complete_menu('{BM}', 'invasor', 'SEGUNDA', '[{"tech_data_sheet_id":"{BF}","portions_predicted":9}]')$q$, '!P0001'),
        ('usa ficha de B em cardápio de A', $q$SELECT public.create_complete_menu('cruzado', 'SEGUNDA', '[{"tech_data_sheet_id":"{BF}","portions_predicted":1}]')$q$, '!23503'),
        ('usa produto de B em ficha de A', $q$SELECT public.create_complete_tech_data_sheet('cruzada', 1, 'KG', 1, 'SUCO', '', '[{"product_id":"f2000000-0000-4000-8000-000000000003","quantity":1}]')$q$, '!23503')
    ) AS c(label, query, expected);

    -- ACESSO DIRETO PROIBIDO (owner, admin e sem empresa)
    INSERT INTO rls_tests (label, who, query, expected)
    SELECT 'bloqueado: ' || c.query, m.id::TEXT, c.query, '!permission denied'
    FROM unnest(ARRAY[u1, u2, u4]) AS m(id)
    CROSS JOIN (VALUES
        ($q$INSERT INTO public.company_members (company_id, user_id, role) VALUES ('{B}', 'f1000000-0000-4000-8000-000000000004', 'admin')$q$),
        ($q$UPDATE public.company_members SET company_id = '{B}' WHERE company_id = '{A}'$q$),
        ($q$DELETE FROM public.company_members WHERE company_id = '{A}'$q$),
        ($q$INSERT INTO public.companies (name, cnpj) VALUES ('invasor', '000000000000000000')$q$),
        ($q$UPDATE public.companies SET name = 'invasor' WHERE id = '{A}'$q$),
        ($q$DELETE FROM public.companies WHERE id = '{A}'$q$),
        ($q$SELECT count(*) FROM public.company_invites$q$),
        ($q$DELETE FROM public.company_invites WHERE company_id = '{A}'$q$),
        ($q$TRUNCATE public.company_invites$q$),
        ($q$TRUNCATE public.menu_items$q$)
    ) AS c(query);

    -- USUÁRIO SEM EMPRESA
    INSERT INTO rls_tests (label, who, query, expected)
    SELECT 'sem empresa não vê ' || tb, u4::TEXT, 'SELECT count(*) FROM public.' || tb, '0'
    FROM unnest(ARRAY['companies','company_members','products','tech_data_sheets','item_details','menus','menu_items']) AS tb;

    INSERT INTO rls_tests (label, who, query, expected) VALUES
    ('sem empresa não insere sem company_id', u4, $q$INSERT INTO public.products (name, unit, cost, category) VALUES ('invasor', 'KG', 1, 'SECOS')$q$, '!row-level security'),
    ('sem empresa não cria cardápio', u4, $q$SELECT public.create_complete_menu('invasor', 'SEGUNDA', '[{"tech_data_sheet_id":"{BF}","portions_predicted":1}]')$q$, '!row-level security'),
    ('sem empresa não insere', u4, $q$INSERT INTO public.products (company_id, name, unit, cost, category) VALUES ('{A}', 'invasor', 'KG', 1, 'SECOS')$q$, '!row-level security');

    -- VISITANTE (anon)
    INSERT INTO rls_tests (label, who, query, expected)
    SELECT 'anon não lê ' || tb, 'anon', 'SELECT count(*) FROM public.' || tb, '!permission denied'
    FROM unnest(ARRAY['companies','company_members','company_invites','products','tech_data_sheets','item_details','menus','menu_items']) AS tb;

    INSERT INTO rls_tests (label, who, query, expected)
    SELECT 'anon não executa: ' || q, 'anon', q, '!permission denied'
    FROM (VALUES
        ($q$SELECT private.current_company_id()$q$),
        ($q$SELECT public.create_company('x', 'x')$q$),
        ($q$SELECT public.create_company_invite()$q$),
        ($q$SELECT public.accept_company_invite('x')$q$),
        ($q$SELECT public.list_company_invites()$q$),
        ($q$SELECT public.cancel_company_invite(NULL)$q$),
        ($q$SELECT public.create_complete_tech_data_sheet('x', 1, 'KG', 1, 'SUCO', '', '[]')$q$),
        ($q$SELECT public.update_complete_tech_data_sheet(NULL, 'x', 1, 'KG', 1, 'SUCO', '', '[]')$q$),
        ($q$SELECT public.create_complete_menu('x', 'SEGUNDA', '[]')$q$),
        ($q$SELECT public.update_complete_menu(NULL, 'x', 'SEGUNDA', '[]')$q$)
    ) AS c(q);

    -- DADOS DE B CONTINUAM INTACTOS
    INSERT INTO rls_tests (label, who, query, expected) VALUES
    ('B intacta', NULL, $q$SELECT concat_ws('/', (SELECT count(*) FROM public.products WHERE company_id = '{B}'), (SELECT sum(quantity)::int FROM public.item_details WHERE company_id = '{B}'), (SELECT sum(portions_predicted) FROM public.menu_items WHERE company_id = '{B}'))$q$, '1/1/1');

    -- EXECUÇÃO
    FOR t IN SELECT * FROM rls_tests ORDER BY ord LOOP
        -- troca os marcadores pelos ids gerados (lidos como postgres)
        SELECT replace(replace(replace(replace(replace(replace(replace(t.query,
            '{A}',  COALESCE((SELECT company_id::TEXT FROM public.company_members WHERE user_id = u1), '')),
            '{B}',  COALESCE((SELECT company_id::TEXT FROM public.company_members WHERE user_id = u3), '')),
            '{BF}', COALESCE((SELECT id::TEXT FROM public.tech_data_sheets WHERE name = 'RLS ficha B' LIMIT 1), '')),
            '{BM}', COALESCE((SELECT id::TEXT FROM public.menus WHERE name = 'RLS menu B' LIMIT 1), '')),
            '{CODE}', COALESCE((SELECT code FROM public.company_invites WHERE created_by = u1 AND used_at IS NULL LIMIT 1), '')),
            '{USED}', COALESCE((SELECT code FROM public.company_invites WHERE created_by = u1 AND used_at IS NOT NULL LIMIT 1), '')),
            '{INV}', COALESCE((SELECT id::TEXT FROM public.company_invites WHERE created_by = u1 AND used_at IS NULL LIMIT 1), ''))
        INTO v_sql;

        v_total := v_total + 1;
        v_got := NULL;

        BEGIN
            IF t.who = 'anon' THEN
                PERFORM set_config('request.jwt.claim.sub', '', true);
                PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
                PERFORM set_config('role', 'anon', true);
            ELSIF t.who IS NOT NULL THEN
                PERFORM set_config('request.jwt.claim.sub', t.who, true);
                PERFORM set_config('request.jwt.claims', json_build_object('sub', t.who, 'role', 'authenticated')::TEXT, true);
                PERFORM set_config('role', 'authenticated', true);
            END IF;

            EXECUTE v_sql INTO v_got;
        EXCEPTION
            WHEN OTHERS THEN
                v_got := CASE
                    WHEN SQLERRM LIKE 'INTO used with a command%' THEN 'o comando foi executado'
                    ELSE '!' || SQLSTATE || ' ' || SQLERRM
                END;
        END;

        PERFORM set_config('role', 'none', true);

        IF NOT COALESCE(
            CASE
                WHEN left(t.expected, 1) = '!'
                    THEN left(v_got, 1) = '!' AND strpos(v_got, substr(t.expected, 2)) > 0
                ELSE v_got = t.expected
            END, false)
        THEN
            v_failed := v_failed + 1;
            v_report := v_report || format(E'\n#%s %s | esperado: %s | obtido: %s',
                t.ord, left(t.label, 80), t.expected, COALESCE(v_got, 'NULL'));
        END IF;
    END LOOP;

    -- Este erro é proposital: mostra o resultado e desfaz tudo
    RAISE EXCEPTION E'RESULTADO RLS: % de % testes passaram.%',
        v_total - v_failed, v_total, v_report;
END;
$test$;
