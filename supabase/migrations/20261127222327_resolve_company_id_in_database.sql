-- COMPANY ID DEFAULTS
ALTER TABLE public.products
ALTER COLUMN company_id SET DEFAULT private.current_company_id();

ALTER TABLE public.tech_data_sheets
ALTER COLUMN company_id SET DEFAULT private.current_company_id();

ALTER TABLE public.item_details
ALTER COLUMN company_id SET DEFAULT private.current_company_id();

ALTER TABLE public.menus
ALTER COLUMN company_id SET DEFAULT private.current_company_id();

ALTER TABLE public.menu_items
ALTER COLUMN company_id SET DEFAULT private.current_company_id();


-- DROP OLD RPC SIGNATURES
DROP FUNCTION public.create_complete_tech_data_sheet(
    UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
);

DROP FUNCTION public.update_complete_tech_data_sheet(
    UUID, UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
);

DROP FUNCTION public.create_complete_menu(
    UUID, VARCHAR, VARCHAR, JSONB
);

DROP FUNCTION public.update_complete_menu(
    UUID, UUID, VARCHAR, VARCHAR, JSONB
);


-- CREATE COMPLETE TECH DATA SHEET FUNCTION
CREATE FUNCTION public.create_complete_tech_data_sheet(
    p_name VARCHAR(40),
    p_yield NUMERIC(10,2),
    p_yield_unit VARCHAR(3),
    p_prep_time INTEGER,
    p_category VARCHAR(20),
    p_obs TEXT,
    p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_company_id UUID := private.current_company_id();
    v_tech_data_sheet public.tech_data_sheets%ROWTYPE;
    v_item_detail public.item_details%ROWTYPE;
    v_item JSONB;
    v_product_id UUID;
    v_quantity NUMERIC(10,2);
    v_items JSONB := '[]'::JSONB;
BEGIN
    IF p_items IS NULL THEN
        RAISE EXCEPTION
            'A ficha técnica precisa conter pelo menos um produto.';
    END IF;

    IF jsonb_typeof(p_items) <> 'array' THEN
        RAISE EXCEPTION
            'Os ingredientes precisam ser enviados em um array.';
    END IF;

    IF jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION
            'A ficha técnica precisa conter pelo menos um produto.';
    END IF;

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        IF jsonb_typeof(v_item) <> 'object' THEN
            RAISE EXCEPTION
                'Cada ingrediente precisa ser um objeto JSON.';
        END IF;

        IF v_item ->> 'product_id' IS NULL
           OR v_item ->> 'quantity' IS NULL
        THEN
            RAISE EXCEPTION
                'Cada ingrediente precisa conter product_id e quantity.';
        END IF;

        v_product_id := (v_item ->> 'product_id')::UUID;
        v_quantity := (v_item ->> 'quantity')::NUMERIC(10,2);

        IF v_quantity <= 0 THEN
            RAISE EXCEPTION
                'A quantidade de cada ingrediente precisa ser maior que zero.';
        END IF;
    END LOOP;

    INSERT INTO public.tech_data_sheets (
        company_id,
        name,
        yield,
        yield_unit,
        prep_time,
        category,
        obs
    )
    VALUES (
        v_company_id,
        p_name,
        p_yield,
        p_yield_unit,
        p_prep_time,
        p_category,
        p_obs
    )
    RETURNING * INTO v_tech_data_sheet;

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO public.item_details (
            company_id,
            tech_data_sheet_id,
            product_id,
            quantity
        )
        VALUES (
            v_company_id,
            v_tech_data_sheet.id,
            (v_item ->> 'product_id')::UUID,
            (v_item ->> 'quantity')::NUMERIC(10,2)
        )
        RETURNING * INTO v_item_detail;

        v_items := v_items ||
            jsonb_build_array(to_jsonb(v_item_detail));
    END LOOP;

    RETURN jsonb_build_object(
        'tech_data_sheet', to_jsonb(v_tech_data_sheet),
        'items', v_items
    );
END;
$$;


-- UPDATE TECH DATA SHEET FUNCTION
CREATE FUNCTION public.update_complete_tech_data_sheet(
    p_tech_data_sheet_id UUID,
    p_name VARCHAR(40),
    p_yield NUMERIC(10,2),
    p_yield_unit VARCHAR(3),
    p_prep_time INTEGER,
    p_category VARCHAR(20),
    p_obs TEXT,
    p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_company_id UUID := private.current_company_id();
    v_tech_data_sheet public.tech_data_sheets%ROWTYPE;
    v_item_detail public.item_details%ROWTYPE;
    v_item JSONB;
    v_items JSONB := '[]'::JSONB;
BEGIN
    IF p_items IS NULL THEN
        RAISE EXCEPTION 'A ficha técnica precisa conter ingredientes.';
    END IF;

    IF jsonb_typeof(p_items) <> 'array' THEN
        RAISE EXCEPTION 'Os ingredientes precisam ser enviados em um array.';
    END IF;

    IF jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'A ficha técnica precisa conter pelo menos um produto.';
    END IF;

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        IF jsonb_typeof(v_item) <> 'object' THEN
            RAISE EXCEPTION 'Cada ingrediente precisa ser um objeto JSON.';
        END IF;

        IF (v_item ->> 'product_id') IS NULL
           OR (v_item ->> 'quantity') IS NULL
        THEN
            RAISE EXCEPTION 'Cada ingrediente precisa conter product_id e quantity.';
        END IF;

        PERFORM (v_item ->> 'product_id')::UUID;
        PERFORM (v_item ->> 'quantity')::NUMERIC(10,2);
    END LOOP;

    UPDATE public.tech_data_sheets
    SET
        name = p_name,
        yield = p_yield,
        yield_unit = p_yield_unit,
        prep_time = p_prep_time,
        category = p_category,
        obs = p_obs
    WHERE id = p_tech_data_sheet_id
      AND company_id = v_company_id
    RETURNING * INTO v_tech_data_sheet;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Ficha técnica não encontrada para esta empresa.';
    END IF;

    DELETE FROM public.item_details AS current_item
    WHERE current_item.company_id = v_company_id
      AND current_item.tech_data_sheet_id = p_tech_data_sheet_id
      AND NOT EXISTS (
          SELECT 1
          FROM jsonb_to_recordset(p_items) AS incoming(product_id UUID)
          WHERE incoming.product_id = current_item.product_id
      );

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO public.item_details (
            company_id,
            tech_data_sheet_id,
            product_id,
            quantity
        )
        VALUES (
            v_company_id,
            p_tech_data_sheet_id,
            (v_item ->> 'product_id')::UUID,
            (v_item ->> 'quantity')::NUMERIC(10,2)
        )
        ON CONFLICT (company_id, tech_data_sheet_id, product_id)
        DO UPDATE SET
            quantity = EXCLUDED.quantity
        RETURNING * INTO v_item_detail;

        v_items := v_items ||
            jsonb_build_array(to_jsonb(v_item_detail));
    END LOOP;

    RETURN jsonb_build_object(
        'tech_data_sheet', to_jsonb(v_tech_data_sheet),
        'items', v_items
    );
END;
$$;


-- CREATE COMPLETE MENU FUNCTION
CREATE FUNCTION public.create_complete_menu(
    p_name VARCHAR(30),
    p_week_day VARCHAR(10),
    p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_company_id UUID := private.current_company_id();
    v_menu public.menus%ROWTYPE;
    v_menu_item public.menu_items%ROWTYPE;
    v_item JSONB;
    v_tech_data_sheet_id UUID;
    v_portions INTEGER;
    v_items JSONB := '[]'::JSONB;
BEGIN
    IF p_items IS NULL THEN
        RAISE EXCEPTION
            'O cardápio precisa conter pelo menos uma ficha técnica.';
    END IF;

    IF jsonb_typeof(p_items) <> 'array' THEN
        RAISE EXCEPTION
            'Os itens do cardápio precisam ser enviados em um array.';
    END IF;

    IF jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION
            'O cardápio precisa conter pelo menos uma ficha técnica.';
    END IF;

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        IF jsonb_typeof(v_item) <> 'object' THEN
            RAISE EXCEPTION
                'Cada item precisa ser um objeto JSON.';
        END IF;

        IF v_item ->> 'tech_data_sheet_id' IS NULL
           OR v_item ->> 'portions_predicted' IS NULL
        THEN
            RAISE EXCEPTION
                'Cada item precisa informar a ficha técnica e as porções previstas.';
        END IF;

        v_tech_data_sheet_id :=
            (v_item ->> 'tech_data_sheet_id')::UUID;

        IF (v_item ->> 'portions_predicted') !~ '^[0-9]+$' THEN
            RAISE EXCEPTION
                'As porções previstas precisam ser um número inteiro positivo.';
        END IF;

        v_portions := (v_item ->> 'portions_predicted')::INTEGER;

        IF v_portions <= 0 THEN
            RAISE EXCEPTION
                'As porções previstas precisam ser um número inteiro positivo.';
        END IF;
    END LOOP;

    INSERT INTO public.menus (
        company_id,
        name,
        week_day
    )
    VALUES (
        v_company_id,
        p_name,
        p_week_day
    )
    RETURNING * INTO v_menu;

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO public.menu_items (
            company_id,
            menu_id,
            tech_data_sheet_id,
            portions_predicted
        )
        VALUES (
            v_company_id,
            v_menu.id,
            (v_item ->> 'tech_data_sheet_id')::UUID,
            (v_item ->> 'portions_predicted')::INTEGER
        )
        RETURNING * INTO v_menu_item;

        v_items := v_items ||
            jsonb_build_array(to_jsonb(v_menu_item));
    END LOOP;

    RETURN jsonb_build_object(
        'menu', to_jsonb(v_menu),
        'items', v_items
    );
END;
$$;


-- UPDATE MENU FUNCTION
CREATE FUNCTION public.update_complete_menu(
    p_menu_id UUID,
    p_name VARCHAR(30),
    p_week_day VARCHAR(10),
    p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_company_id UUID := private.current_company_id();
    v_menu public.menus%ROWTYPE;
    v_menu_item public.menu_items%ROWTYPE;
    v_item JSONB;
    v_items JSONB := '[]'::JSONB;
BEGIN
    IF p_items IS NULL THEN
        RAISE EXCEPTION
            'O cardápio precisa conter pelo menos uma ficha técnica.';
    END IF;

    IF jsonb_typeof(p_items) <> 'array' THEN
        RAISE EXCEPTION
            'Os itens do cardápio precisam ser enviados em um array.';
    END IF;

    IF jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION
            'O cardápio precisa conter pelo menos uma ficha técnica.';
    END IF;

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        IF jsonb_typeof(v_item) <> 'object' THEN
            RAISE EXCEPTION
                'Cada item precisa ser um objeto JSON.';
        END IF;

        IF v_item ->> 'tech_data_sheet_id' IS NULL
           OR v_item ->> 'portions_predicted' IS NULL
        THEN
            RAISE EXCEPTION
                'Cada item precisa informar a ficha técnica e as porções previstas.';
        END IF;

        PERFORM (v_item ->> 'tech_data_sheet_id')::UUID;

        IF (v_item ->> 'portions_predicted') !~ '^[0-9]+$' THEN
            RAISE EXCEPTION
                'As porções previstas precisam ser um número inteiro positivo.';
        END IF;

        IF (v_item ->> 'portions_predicted')::INTEGER <= 0 THEN
            RAISE EXCEPTION
                'As porções previstas precisam ser maiores que zero.';
        END IF;
    END LOOP;

    UPDATE public.menus
    SET
        name = p_name,
        week_day = p_week_day
    WHERE id = p_menu_id
      AND company_id = v_company_id
    RETURNING * INTO v_menu;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Cardápio não encontrado.';
    END IF;

    DELETE FROM public.menu_items AS current_item
    WHERE current_item.company_id = v_company_id
      AND current_item.menu_id = p_menu_id
      AND NOT EXISTS (
          SELECT 1
          FROM jsonb_to_recordset(p_items)
              AS incoming(tech_data_sheet_id UUID)
          WHERE incoming.tech_data_sheet_id =
                current_item.tech_data_sheet_id
      );

    FOR v_item IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO public.menu_items (
            company_id,
            menu_id,
            tech_data_sheet_id,
            portions_predicted
        )
        VALUES (
            v_company_id,
            p_menu_id,
            (v_item ->> 'tech_data_sheet_id')::UUID,
            (v_item ->> 'portions_predicted')::INTEGER
        )
        ON CONFLICT (
            company_id,
            menu_id,
            tech_data_sheet_id
        )
        DO UPDATE SET
            portions_predicted = EXCLUDED.portions_predicted
        RETURNING * INTO v_menu_item;

        v_items := v_items ||
            jsonb_build_array(to_jsonb(v_menu_item));
    END LOOP;

    RETURN jsonb_build_object(
        'menu', to_jsonb(v_menu),
        'items', v_items
    );
END;
$$;


-- GRANT AND REVOKE PRIVILEGES
REVOKE ALL ON FUNCTION public.create_complete_tech_data_sheet(
    VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.update_complete_tech_data_sheet(
    UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.create_complete_menu(
    VARCHAR, VARCHAR, JSONB
)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.update_complete_menu(
    UUID, VARCHAR, VARCHAR, JSONB
)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_complete_tech_data_sheet(
    VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.update_complete_tech_data_sheet(
    UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.create_complete_menu(
    VARCHAR, VARCHAR, JSONB
)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.update_complete_menu(
    UUID, VARCHAR, VARCHAR, JSONB
)
TO authenticated;
