-- UPDATE CREATE COMPANY FUNCTION
-- Checks the existing membership before inserting the company (ZC004 before ZC005)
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
REVOKE ALL ON FUNCTION public.create_company(TEXT, TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_company(TEXT, TEXT)
TO authenticated;
