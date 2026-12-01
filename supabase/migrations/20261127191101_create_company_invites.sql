-- COMPANY INVITES
CREATE TABLE public.company_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id) ON DELETE CASCADE,

    code VARCHAR(10) NOT NULL UNIQUE
        CHECK (CHAR_LENGTH(code) = 10 AND code = UPPER(code)),

    created_by UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '7 days',

    used_at TIMESTAMPTZ,

    used_by UUID
        REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX idx_company_invites_company
ON public.company_invites (company_id);

ALTER TABLE public.company_invites ENABLE ROW LEVEL SECURITY;


-- CREATE COMPANY INVITE FUNCTION
CREATE FUNCTION public.create_company_invite()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_company_id UUID;
    v_invite public.company_invites%ROWTYPE;
    v_attempts INTEGER := 0;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'O usuário não está autenticado.'
            USING ERRCODE = 'ZC001';
    END IF;

    SELECT company_id
    INTO v_company_id
    FROM public.company_members
    WHERE user_id = v_user_id
      AND role = 'owner';

    IF v_company_id IS NULL THEN
        RAISE EXCEPTION 'Apenas o proprietário pode gerenciar convites.'
            USING ERRCODE = 'ZC006';
    END IF;

    LOOP
        BEGIN
            INSERT INTO public.company_invites (
                company_id,
                code,
                created_by
            )
            VALUES (
                v_company_id,
                pg_catalog.upper(
                    pg_catalog.substr(
                        pg_catalog.replace(
                            pg_catalog.gen_random_uuid()::TEXT,
                            '-',
                            ''
                        ),
                        1,
                        10
                    )
                ),
                v_user_id
            )
            RETURNING * INTO v_invite;

            EXIT;

        EXCEPTION
            WHEN unique_violation THEN
                v_attempts := v_attempts + 1;

                IF v_attempts >= 5 THEN
                    RAISE;
                END IF;
        END;
    END LOOP;

    RETURN pg_catalog.jsonb_build_object(
        'id', v_invite.id,
        'code', v_invite.code,
        'created_at', v_invite.created_at,
        'expires_at', v_invite.expires_at
    );
END;
$$;


-- ACCEPT COMPANY INVITE FUNCTION
CREATE FUNCTION public.accept_company_invite(
    p_code TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_code TEXT;

    v_invite public.company_invites%ROWTYPE;
    v_company public.companies%ROWTYPE;
    v_membership public.company_members%ROWTYPE;

    v_constraint_name TEXT;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'O usuário não está autenticado.'
            USING ERRCODE = 'ZC001';
    END IF;

    v_code := pg_catalog.upper(pg_catalog.btrim(p_code));

    IF v_code IS NULL OR v_code = '' THEN
        RAISE EXCEPTION 'Código de convite não encontrado.'
            USING ERRCODE = 'ZC007';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.company_members
        WHERE user_id = v_user_id
    ) THEN
        RAISE EXCEPTION 'O usuário já pertence a uma empresa.'
            USING ERRCODE = 'ZC004';
    END IF;

    SELECT *
    INTO v_invite
    FROM public.company_invites
    WHERE code = v_code
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Código de convite não encontrado.'
            USING ERRCODE = 'ZC007';
    END IF;

    IF v_invite.used_at IS NOT NULL THEN
        RAISE EXCEPTION 'Convite já utilizado.'
            USING ERRCODE = 'ZC008';
    END IF;

    IF v_invite.expires_at <= pg_catalog.now() THEN
        RAISE EXCEPTION 'Convite expirado.'
            USING ERRCODE = 'ZC009';
    END IF;

    BEGIN
        INSERT INTO public.company_members (
            company_id,
            user_id,
            role
        )
        VALUES (
            v_invite.company_id,
            v_user_id,
            'admin'
        )
        RETURNING * INTO v_membership;

    EXCEPTION
        WHEN unique_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint_name = CONSTRAINT_NAME;

            IF v_constraint_name = 'company_members_user_id_key' THEN
                RAISE EXCEPTION 'O usuário já pertence a uma empresa.'
                    USING ERRCODE = 'ZC004';
            ELSE
                RAISE;
            END IF;
    END;

    UPDATE public.company_invites
    SET
        used_at = pg_catalog.now(),
        used_by = v_user_id
    WHERE id = v_invite.id;

    SELECT *
    INTO v_company
    FROM public.companies
    WHERE id = v_invite.company_id;

    RETURN pg_catalog.jsonb_build_object(
        'company', pg_catalog.to_jsonb(v_company),
        'membership', pg_catalog.to_jsonb(v_membership)
    );
END;
$$;


-- LIST COMPANY INVITES FUNCTION
CREATE FUNCTION public.list_company_invites()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_company_id UUID;
    v_invites JSONB;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'O usuário não está autenticado.'
            USING ERRCODE = 'ZC001';
    END IF;

    SELECT company_id
    INTO v_company_id
    FROM public.company_members
    WHERE user_id = v_user_id
      AND role = 'owner';

    IF v_company_id IS NULL THEN
        RAISE EXCEPTION 'Apenas o proprietário pode gerenciar convites.'
            USING ERRCODE = 'ZC006';
    END IF;

    SELECT COALESCE(
        pg_catalog.jsonb_agg(
            pg_catalog.jsonb_build_object(
                'id', i.id,
                'code', i.code,
                'created_at', i.created_at,
                'expires_at', i.expires_at
            )
            ORDER BY i.created_at DESC
        ),
        '[]'::JSONB
    )
    INTO v_invites
    FROM public.company_invites AS i
    WHERE i.company_id = v_company_id
      AND i.used_at IS NULL
      AND i.expires_at > pg_catalog.now();

    RETURN v_invites;
END;
$$;


-- CANCEL COMPANY INVITE FUNCTION
CREATE FUNCTION public.cancel_company_invite(
    p_invite_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID;
    v_company_id UUID;
    v_deleted_id UUID;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'O usuário não está autenticado.'
            USING ERRCODE = 'ZC001';
    END IF;

    SELECT company_id
    INTO v_company_id
    FROM public.company_members
    WHERE user_id = v_user_id
      AND role = 'owner';

    IF v_company_id IS NULL THEN
        RAISE EXCEPTION 'Apenas o proprietário pode gerenciar convites.'
            USING ERRCODE = 'ZC006';
    END IF;

    DELETE FROM public.company_invites
    WHERE id = p_invite_id
      AND company_id = v_company_id
      AND used_at IS NULL
    RETURNING id INTO v_deleted_id;

    IF v_deleted_id IS NULL THEN
        RAISE EXCEPTION 'Código de convite não encontrado.'
            USING ERRCODE = 'ZC007';
    END IF;

    RETURN pg_catalog.jsonb_build_object('id', v_deleted_id);
END;
$$;


-- GRANT AND REVOKE PRIVILEGES
REVOKE ALL ON FUNCTION public.create_company_invite()
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.accept_company_invite(TEXT)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.list_company_invites()
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.cancel_company_invite(UUID)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_company_invite()
TO authenticated;

GRANT EXECUTE ON FUNCTION public.accept_company_invite(TEXT)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.list_company_invites()
TO authenticated;

GRANT EXECUTE ON FUNCTION public.cancel_company_invite(UUID)
TO authenticated;
