
-- COMPANIES
CREATE POLICY "temporary_dev_access"
ON public.companies
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- COMPANY MEMBERS
CREATE POLICY "temporary_dev_access"
ON public.company_members
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- PRODUCTS
CREATE POLICY "temporary_dev_access"
ON public.products
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- TECH DATA SHEETS
CREATE POLICY "temporary_dev_access"
ON public.tech_data_sheets
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- ITEM DETAILS
CREATE POLICY "temporary_dev_access"
ON public.item_details
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- MENUS
CREATE POLICY "temporary_dev_access"
ON public.menus
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- MENU ITEMS
CREATE POLICY "temporary_dev_access"
ON public.menu_items
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);