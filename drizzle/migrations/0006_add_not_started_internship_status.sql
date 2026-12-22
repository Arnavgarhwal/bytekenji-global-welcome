ALTER TABLE public.internship_records DROP CONSTRAINT internship_records_internship_status_check;
ALTER TABLE public.internship_records ADD CONSTRAINT internship_records_internship_status_check CHECK (internship_status IN ('not_started','in_progress','completed','cancelled'));
CREATE OR REPLACE FUNCTION public.set_internship_status(p_id uuid,p_status text) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path TO public,pg_temp AS $$
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') OR NOT public.has_mfa_admin_access() THEN RAISE EXCEPTION 'Verified administrator access required'; END IF;
 IF p_status NOT IN ('not_started','in_progress','completed','cancelled') OR p_status IS NULL THEN RAISE EXCEPTION 'Choose a valid internship status'; END IF;
 UPDATE public.internship_records SET internship_status=p_status WHERE id=p_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Internship record not found'; END IF;
END $$;
