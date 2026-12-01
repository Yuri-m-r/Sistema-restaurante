
-- UPDATE PRODUCTS CATEGORY CHECK

ALTER TABLE public.products
DROP CONSTRAINT products_category_check;

ALTER TABLE public.products
ADD CONSTRAINT products_category_check
CHECK (
    category IN (
        'CARBOIDRATOS',
        'PROTEINAS',
        'LEGUMINOSAS',
        'GRÃOS E CEREAIS',
        'FARINHAS MASSAS',
        'SECOS',
        'TEMPEROS CONDIMENTOS',
        'ERVAS E ESPECIARIAS',
        'HORTIFRUTI',
        'FRUTAS',
        'VERDURAS E LEGUMES',
        'LATICÍNIOS',
        'ÓLEOS E GORDURAS',
        'MOLHOS',
        'AÇÚCARES E ADOÇANTES',
        'BEBIDAS',
        'POLPAS DE FRUTAS',
        'PANIFICAÇÃO',
        'CONFEITARIA',
        'FRIOS'
    )
);
