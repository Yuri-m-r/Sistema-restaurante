-- Drop the unique constraint on the company name
ALTER TABLE public.companies
DROP CONSTRAINT companies_name_key;