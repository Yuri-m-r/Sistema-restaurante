-- PRIVATE SCHEMA
CREATE SCHEMA IF NOT EXISTS private;


-- CURRENT COMPANY ID FUNCTION
CREATE FUNCTION private.current_company_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT company_id
    FROM public.company_members
    WHERE user_id = auth.uid();
$$;

REVOKE ALL ON SCHEMA private
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION private.current_company_id()
FROM PUBLIC, anon;

GRANT USAGE ON SCHEMA private
TO authenticated;

GRANT EXECUTE ON FUNCTION private.current_company_id()
TO authenticated;


-- DROP TEMPORARY POLICIES
DROP POLICY "temporary_dev_access" ON public.companies;
DROP POLICY "temporary_dev_access" ON public.company_members;
DROP POLICY "temporary_dev_access" ON public.products;
DROP POLICY "temporary_dev_access" ON public.tech_data_sheets;
DROP POLICY "temporary_dev_access" ON public.item_details;
DROP POLICY "temporary_dev_access" ON public.menus;
DROP POLICY "temporary_dev_access" ON public.menu_items;


-- TABLE PRIVILEGES
REVOKE ALL ON TABLE
    public.companies,
    public.company_members,
    public.company_invites,
    public.products,
    public.tech_data_sheets,
    public.item_details,
    public.menus,
    public.menu_items
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
    public.companies,
    public.company_members
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.products,
    public.tech_data_sheets,
    public.item_details,
    public.menus,
    public.menu_items
TO authenticated;


-- COMPANIES
CREATE POLICY "members_select_own_company"
ON public.companies
FOR SELECT
TO authenticated
USING (id = (SELECT private.current_company_id()));


-- COMPANY MEMBERS
CREATE POLICY "users_select_own_membership"
ON public.company_members
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));


-- PRODUCTS
CREATE POLICY "members_select_products"
ON public.products
FOR SELECT
TO authenticated
USING (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_insert_products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_update_products"
ON public.products
FOR UPDATE
TO authenticated
USING (company_id = (SELECT private.current_company_id()))
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_delete_products"
ON public.products
FOR DELETE
TO authenticated
USING (company_id = (SELECT private.current_company_id()));


-- TECH DATA SHEETS
CREATE POLICY "members_select_tech_data_sheets"
ON public.tech_data_sheets
FOR SELECT
TO authenticated
USING (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_insert_tech_data_sheets"
ON public.tech_data_sheets
FOR INSERT
TO authenticated
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_update_tech_data_sheets"
ON public.tech_data_sheets
FOR UPDATE
TO authenticated
USING (company_id = (SELECT private.current_company_id()))
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_delete_tech_data_sheets"
ON public.tech_data_sheets
FOR DELETE
TO authenticated
USING (company_id = (SELECT private.current_company_id()));


-- ITEM DETAILS
CREATE POLICY "members_select_item_details"
ON public.item_details
FOR SELECT
TO authenticated
USING (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_insert_item_details"
ON public.item_details
FOR INSERT
TO authenticated
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_update_item_details"
ON public.item_details
FOR UPDATE
TO authenticated
USING (company_id = (SELECT private.current_company_id()))
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_delete_item_details"
ON public.item_details
FOR DELETE
TO authenticated
USING (company_id = (SELECT private.current_company_id()));


-- MENUS
CREATE POLICY "members_select_menus"
ON public.menus
FOR SELECT
TO authenticated
USING (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_insert_menus"
ON public.menus
FOR INSERT
TO authenticated
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_update_menus"
ON public.menus
FOR UPDATE
TO authenticated
USING (company_id = (SELECT private.current_company_id()))
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_delete_menus"
ON public.menus
FOR DELETE
TO authenticated
USING (company_id = (SELECT private.current_company_id()));


-- MENU ITEMS
CREATE POLICY "members_select_menu_items"
ON public.menu_items
FOR SELECT
TO authenticated
USING (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_insert_menu_items"
ON public.menu_items
FOR INSERT
TO authenticated
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_update_menu_items"
ON public.menu_items
FOR UPDATE
TO authenticated
USING (company_id = (SELECT private.current_company_id()))
WITH CHECK (company_id = (SELECT private.current_company_id()));

CREATE POLICY "members_delete_menu_items"
ON public.menu_items
FOR DELETE
TO authenticated
USING (company_id = (SELECT private.current_company_id()));


-- RPC PRIVILEGES
REVOKE ALL ON FUNCTION public.create_complete_tech_data_sheet(
    UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.update_complete_tech_data_sheet(
    UUID, UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.create_complete_menu(
    UUID, VARCHAR, VARCHAR, JSONB
)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.update_complete_menu(
    UUID, UUID, VARCHAR, VARCHAR, JSONB
)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_complete_tech_data_sheet(
    UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.update_complete_tech_data_sheet(
    UUID, UUID, VARCHAR, NUMERIC, VARCHAR, INTEGER, VARCHAR, TEXT, JSONB
)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.create_complete_menu(
    UUID, VARCHAR, VARCHAR, JSONB
)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.update_complete_menu(
    UUID, UUID, VARCHAR, VARCHAR, JSONB
)
TO authenticated;
