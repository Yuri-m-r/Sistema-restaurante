-- AUTOMATIC UPDATE OF THE LATEST REVISION
CREATE  FUNCTION public.update_last_revision()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.last_revision = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_last_revision
BEFORE UPDATE ON public.tech_data_sheets
FOR EACH ROW
EXECUTE FUNCTION public.update_last_revision();

