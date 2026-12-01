-- COMPANIES
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL UNIQUE
    CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    cnpj VARCHAR(18) NOT NULL UNIQUE
        CHECK (CHAR_LENGTH(cnpj) = 18),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- COMPANY MEMBERS
CREATE TABLE public.company_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id) ON DELETE CASCADE,

    user_id UUID NOT NULL UNIQUE
        REFERENCES auth.users(id) ON DELETE CASCADE,

    role VARCHAR(20) NOT NULL
        CHECK (role IN ('owner', 'admin'))
);

CREATE UNIQUE INDEX unique_company_owner
ON public.company_members (company_id)
WHERE role = 'owner';

CREATE INDEX idx_company_members_company
ON public.company_members (company_id);



-- PRODUCTS
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id) ON DELETE CASCADE,

    name VARCHAR(30) NOT NULL
    CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    unit VARCHAR(3) NOT NULL
        CHECK (unit IN (
            'KG', 'G', 'L', 'ML', 'CX', 'PCT', 'UN'
        )),

    cost NUMERIC(10,2) NOT NULL
        CHECK (cost > 0),

    category VARCHAR(30) NOT NULL
        CHECK (category IN (
            'CARBOIDRATOS',
            'PROTEINAS',
            'LEGUMINOSAS',
            'GRÃOS CEREAIS',
            'FARINHAS MASSAS',
            'SECOS',
            'TEMPEROS CONDIMENTOS',
            'ERVAS ESPECIARIAS',
            'HORTIFRUTI',
            'FRUTAS',
            'VERDURAS LEGUMES',
            'LATICÍNIOS',
            'ÓLEOS GORDURAS',
            'MOLHOS',
            'AÇÚCARES ADOÇANTES',
            'BEBIDAS',
            'POLPAS DE FRUTAS',
            'PANIFICAÇÃO',
            'CONFEITARIA',
            'FRIOS'
        )),

    UNIQUE (company_id, name),

    UNIQUE (company_id, id)
);



-- TECH DATA SHEETS
CREATE TABLE public.tech_data_sheets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id) ON DELETE CASCADE,

    name VARCHAR(40) NOT NULL
    CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    yield NUMERIC(10,2) NOT NULL
        CHECK (yield > 0),

    yield_unit VARCHAR(3) NOT NULL
        CHECK (yield_unit IN (
            'KG', 'G', 'L', 'ML', 'CX', 'PCT', 'UN'
        )),

    obs TEXT,

    prep_time INTEGER NOT NULL
        CHECK (prep_time > 0),

    category VARCHAR(20) NOT NULL
        CHECK (category IN (
            'ENTRADA',
            'PRATO PRINCIPAL',
            'ACOMPANHAMENTO',
            'SOBREMESA',
            'MOLHO',
            'SUCO',
            'DRINK'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    last_revision TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (company_id, name),

    UNIQUE (company_id, id)
);



-- ITEM DETAILS
CREATE TABLE public.item_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id) ON DELETE CASCADE,

    product_id UUID NOT NULL,

    tech_data_sheet_id UUID NOT NULL,

    quantity NUMERIC(10,2) NOT NULL
        CHECK (quantity > 0),

    UNIQUE (company_id, tech_data_sheet_id, product_id),

    FOREIGN KEY (company_id, product_id)
        REFERENCES public.products(company_id, id),
        

    FOREIGN KEY (company_id, tech_data_sheet_id)
        REFERENCES public.tech_data_sheets(company_id, id)
        ON DELETE CASCADE
);

CREATE INDEX idx_item_details_product
ON public.item_details (company_id, product_id);



-- MENUS
CREATE TABLE public.menus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id) ON DELETE CASCADE,

    name VARCHAR(30) NOT NULL
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    week_day VARCHAR(10) NOT NULL
        CHECK (week_day IN (
            'SEGUNDA',
            'TERÇA',
            'QUARTA',
            'QUINTA',
            'SEXTA',
            'SÁBADO',
            'DOMINGO'
        )),

    UNIQUE (company_id, name),

    UNIQUE (company_id, id)
);



-- MENU ITEMS
CREATE TABLE public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES public.companies(id) ON DELETE CASCADE,

    tech_data_sheet_id UUID NOT NULL,

    menu_id UUID NOT NULL,

    portions_predicted INTEGER NOT NULL
        CHECK (portions_predicted > 0),

    UNIQUE (company_id, menu_id, tech_data_sheet_id),

    FOREIGN KEY (company_id, tech_data_sheet_id)
        REFERENCES public.tech_data_sheets(company_id, id),
       

    FOREIGN KEY (company_id, menu_id)
        REFERENCES public.menus(company_id, id)
        ON DELETE CASCADE
);

CREATE INDEX idx_menu_items_tech_data_sheet
ON public.menu_items (company_id, tech_data_sheet_id);


-- RLS ACTIVATION
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tech_data_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

