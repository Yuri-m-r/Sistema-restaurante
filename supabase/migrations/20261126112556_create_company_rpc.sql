
-- VALIDATE CNPJ FUNCTION
CREATE FUNCTION public.is_valid_cnpj(
    p_cnpj TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
DECLARE
    v_cnpj TEXT;
    v_digits TEXT;
    v_sum INTEGER := 0;
    v_remainder INTEGER;
    v_digit1 INTEGER;
    v_digit2 INTEGER;

    v_weights1 INTEGER[] := ARRAY[
        5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2
    ];

    v_weights2 INTEGER[] := ARRAY[
        6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2
    ];

BEGIN
    v_cnpj := pg_catalog.upper(pg_catalog.btrim(p_cnpj));

    IF v_cnpj IS NULL
       OR v_cnpj !~ '^[A-Z0-9]{2}\.[A-Z0-9]{3}\.[A-Z0-9]{3}/[A-Z0-9]{4}-[0-9]{2}$'
    THEN
        RETURN FALSE;
    END IF;

    v_digits := pg_catalog.regexp_replace(
        v_cnpj,
        '[./-]',
        '',
        'g'
    );

    IF v_digits = pg_catalog.repeat(
        pg_catalog.substr(v_digits, 1, 1),
        14
    ) THEN
        RETURN FALSE;
    END IF;

    FOR i IN 1..12 LOOP
        v_sum := v_sum +
            (
                pg_catalog.ascii(
                    pg_catalog.substr(v_digits, i, 1)
                ) - 48
            ) * v_weights1[i];
    END LOOP;

    v_remainder := v_sum % 11;

    v_digit1 := CASE
        WHEN v_remainder < 2 THEN 0
        ELSE 11 - v_remainder
    END;

    IF pg_catalog.substr(v_digits, 13, 1) <> v_digit1::TEXT THEN
        RETURN FALSE;
    END IF;

    v_sum := 0;

    FOR i IN 1..13 LOOP
        v_sum := v_sum +
            (
                pg_catalog.ascii(
                    pg_catalog.substr(v_digits, i, 1)
                ) - 48
            ) * v_weights2[i];
    END LOOP;

    v_remainder := v_sum % 11;

    v_digit2 := CASE
        WHEN v_remainder < 2 THEN 0
        ELSE 11 - v_remainder
    END;

    IF pg_catalog.substr(v_digits, 14, 1) <> v_digit2::TEXT THEN
        RETURN FALSE;
    END IF;

    RETURN TRUE;
END;
$$;


-- CREATE COMPANY FUNCTION
CREATE OR REPLACE FUNCTION public.create_company(
    p_name TEXT,
    p_cnpj TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_name TEXT;
    v_cnpj TEXT;

    v_company public.companies%ROWTYPE;
    v_membership public.company_members%ROWTYPE;

    v_constraint_name TEXT;

BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'O usuário não está autenticado.'
            USING ERRCODE = 'ZC001';
    END IF;

    v_name := pg_catalog.btrim(p_name);

    IF v_name IS NULL
       OR v_name = ''
       OR pg_catalog.char_length(v_name) > 100
    THEN
        RAISE EXCEPTION 'Nome da empresa inválido.'
            USING ERRCODE = 'ZC002';
    END IF;

    v_cnpj := pg_catalog.upper(pg_catalog.btrim(p_cnpj));

    IF NOT public.is_valid_cnpj(v_cnpj) THEN
        RAISE EXCEPTION 'CNPJ inválido.'
            USING ERRCODE = 'ZC003';
    END IF;

    IF EXISTS (
    SELECT 1
    FROM public.company_members
    WHERE user_id = v_user_id
    ) THEN
    RAISE EXCEPTION 'O usuário já pertence a uma empresa.'
        USING ERRCODE = 'ZC004';
END IF;

    BEGIN
        INSERT INTO public.companies (
            name,
            cnpj
        )
        VALUES (
            v_name,
            v_cnpj
        )
        RETURNING * INTO v_company;

        INSERT INTO public.company_members (
            company_id,
            user_id,
            role
        )
        VALUES (
            v_company.id,
            v_user_id,
            'owner'
        )
        RETURNING * INTO v_membership;

    EXCEPTION
        WHEN unique_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint_name = CONSTRAINT_NAME;

            IF v_constraint_name = 'companies_cnpj_key' THEN
                RAISE EXCEPTION 'CNPJ já cadastrado.'
                    USING ERRCODE = 'ZC005';

            ELSIF v_constraint_name = 'company_members_user_id_key' THEN
                RAISE EXCEPTION 'O usuário já pertence a uma empresa.'
                    USING ERRCODE = 'ZC004';

            ELSE
                RAISE;
            END IF;

    END;

    RETURN pg_catalog.jsonb_build_object(
        'company', pg_catalog.to_jsonb(v_company),
        'membership', pg_catalog.to_jsonb(v_membership)
    );

END;
$$;

-- GRANT AND REVOKE PRIVILEGES
REVOKE ALL ON FUNCTION public.is_valid_cnpj(TEXT)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.create_company(TEXT, TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_company(TEXT, TEXT)
TO authenticated;