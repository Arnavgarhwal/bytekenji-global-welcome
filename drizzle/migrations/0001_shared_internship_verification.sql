CREATE TABLE public.internship_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 verification_code text NOT NULL UNIQUE DEFAULT upper(replace(gen_random_uuid()::text,'-','')),
 recipient_name text NOT NULL, internship_field text NOT NULL DEFAULT '', branch text NOT NULL DEFAULT '', stream_program text NOT NULL DEFAULT '', institute text NOT NULL DEFAULT '', tenure text NOT NULL DEFAULT '', start_date text NOT NULL DEFAULT '', end_date text NOT NULL DEFAULT '',
 internship_status text NOT NULL DEFAULT 'in_progress' CHECK (internship_status IN ('in_progress','completed','cancelled')),
 created_by uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE ON public.internship_records TO authenticated;
GRANT ALL ON public.internship_records TO service_role;
ALTER TABLE public.internship_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verified staff read internships" ON public.internship_records FOR SELECT TO authenticated USING (public.has_staff_access(auth.uid()) AND public.has_mfa_admin_access());
CREATE POLICY "Verified staff create internships" ON public.internship_records FOR INSERT TO authenticated WITH CHECK (public.has_staff_access(auth.uid()) AND public.has_mfa_admin_access() AND created_by=auth.uid() AND internship_status='in_progress');
CREATE POLICY "Verified admins change internships" ON public.internship_records FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin') AND public.has_mfa_admin_access()) WITH CHECK (public.has_role(auth.uid(),'admin') AND public.has_mfa_admin_access());
CREATE INDEX internship_records_created_idx ON public.internship_records(created_at,id);
ALTER TABLE public.internship_documents ADD COLUMN internship_id uuid REFERENCES public.internship_records(id);
CREATE INDEX internship_documents_internship_idx ON public.internship_documents(internship_id);
CREATE OR REPLACE FUNCTION public.prepare_internship_document() RETURNS trigger LANGUAGE plpgsql SET search_path TO public,pg_temp AS $$
DECLARE hex_a text := replace(gen_random_uuid()::text,'-',''); rec public.internship_records;
BEGIN
 IF TG_OP='INSERT' THEN
  NEW.created_by:=coalesce(auth.uid(),NEW.created_by);
  NEW.reference_no:='BK-'||CASE NEW.doc_type WHEN 'offer_letter' THEN 'OL' WHEN 'completion_certificate' THEN 'IC' ELSE 'LR' END||'-'||to_char(now(),'YYYY')||'-'||upper(substr(hex_a,1,8));
 ELSE
  NEW.doc_type:=OLD.doc_type; NEW.reference_no:=OLD.reference_no; NEW.created_by:=OLD.created_by; NEW.created_at:=OLD.created_at; NEW.issued_at:=OLD.issued_at; NEW.internship_id:=OLD.internship_id; NEW.verification_code:=OLD.verification_code;
 END IF;
 IF NEW.doc_type IN ('offer_letter','completion_certificate') THEN
  IF NEW.internship_id IS NULL THEN
   INSERT INTO public.internship_records(recipient_name,internship_field,branch,stream_program,institute,tenure,start_date,end_date,created_by)
   VALUES(NEW.recipient_name,coalesce(NEW.form_data->>'internship_field',''),coalesce(NEW.form_data->>'branch',''),coalesce(NEW.form_data->>'stream_program',''),coalesce(NEW.form_data->>'institute',''),coalesce(NEW.form_data->>'tenure',''),coalesce(NEW.form_data->>'start_date',''),coalesce(NEW.form_data->>'end_date',''),NEW.created_by) RETURNING * INTO rec;
   NEW.internship_id:=rec.id;
  ELSE
   SELECT * INTO rec FROM public.internship_records WHERE id=NEW.internship_id;
   IF rec.id IS NULL THEN RAISE EXCEPTION 'Internship record not found'; END IF;
  END IF;
  NEW.verification_code:=rec.verification_code; NEW.qr_enabled:=true; NEW.recipient_name:=rec.recipient_name;
  NEW.form_data:=NEW.form_data||jsonb_build_object('recipient_name',rec.recipient_name,'internship_field',rec.internship_field,'branch',rec.branch,'stream_program',rec.stream_program,'institute',rec.institute,'tenure',rec.tenure,'start_date',rec.start_date,'end_date',rec.end_date);
 ELSE NEW.verification_code:=NULL; NEW.qr_enabled:=false;
 END IF;
 IF NEW.status='issued' AND NEW.issued_at IS NULL THEN NEW.issued_at:=now(); END IF;
 NEW.updated_at:=now(); RETURN NEW;
END $$;
CREATE FUNCTION public.verify_internship(p_code text) RETURNS TABLE(recipient_name text,internship_field text,branch text,stream_program text,institute text,tenure text,start_date text,end_date text,internship_status text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO public,pg_temp AS $$
 SELECT r.recipient_name,r.internship_field,r.branch,r.stream_program,r.institute,r.tenure,r.start_date,r.end_date,r.internship_status FROM public.internship_records r
 WHERE char_length(coalesce(p_code,'')) BETWEEN 16 AND 40 AND r.verification_code=upper(btrim(p_code))
 AND EXISTS(SELECT 1 FROM public.internship_documents d WHERE d.internship_id=r.id AND d.consent_confirmed AND d.status IN ('issued','revoked'))
$$;
REVOKE ALL ON FUNCTION public.verify_internship(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_internship(text) TO anon,authenticated,service_role;
CREATE FUNCTION public.set_internship_status(p_id uuid,p_status text) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path TO public,pg_temp AS $$
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') OR NOT public.has_mfa_admin_access() THEN RAISE EXCEPTION 'Verified administrator access required'; END IF;
 IF p_status NOT IN ('in_progress','completed','cancelled') OR p_status IS NULL THEN RAISE EXCEPTION 'Choose a valid internship status'; END IF;
 UPDATE public.internship_records SET internship_status=p_status WHERE id=p_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Internship record not found'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.set_internship_status(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_internship_status(uuid,text) TO authenticated,service_role;