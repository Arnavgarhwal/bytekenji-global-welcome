-- Lets verified administrators edit a staff member's details/role and remove their access.
CREATE FUNCTION public.update_staff(p_email text, p_full_name text, p_designation text, p_role public.app_role, p_signature text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  normalized_email text := lower(btrim(coalesce(p_email, '')));
  v_name text := btrim(coalesce(p_full_name, ''));
  v_designation text := nullif(btrim(coalesce(p_designation, '')), '');
  v_signature text := nullif(p_signature, '');
  target_user uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) OR NOT public.has_mfa_admin_access() THEN
    RAISE EXCEPTION 'MFA-protected administrator access required';
  END IF;
  IF normalized_email = 'arnavgarhwal@gmail.com' THEN
    RAISE EXCEPTION 'The primary administrator cannot be changed here';
  END IF;
  IF p_role IS NULL THEN RAISE EXCEPTION 'Choose a role'; END IF;
  IF char_length(v_name) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'Enter the staff member''s name (up to 120 characters)';
  END IF;
  IF char_length(coalesce(v_designation, '')) > 120 THEN RAISE EXCEPTION 'Designation is too long'; END IF;
  IF v_signature IS NOT NULL AND (char_length(v_signature) > 300000
     OR v_signature !~ '^data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+$') THEN
    RAISE EXCEPTION 'The signature must be a PNG or JPEG image under 200 KB';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.staff_invitations WHERE email = normalized_email) THEN
    RAISE EXCEPTION 'Staff member not found';
  END IF;

  SELECT u.id INTO target_user FROM auth.users u WHERE lower(u.email) = normalized_email LIMIT 1;
  IF target_user = auth.uid() AND p_role <> 'admin'::public.app_role THEN
    RAISE EXCEPTION 'You cannot remove your own administrator role';
  END IF;

  UPDATE public.staff_invitations
    SET role = p_role, full_name = v_name, designation = v_designation,
        signature = coalesce(v_signature, signature)
    WHERE email = normalized_email;

  IF target_user IS NOT NULL AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = target_user) THEN
    UPDATE public.user_roles SET role = p_role WHERE user_id = target_user;
  END IF;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.update_staff(text, text, text, public.app_role, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.update_staff(text, text, text, public.app_role, text) TO authenticated;

CREATE FUNCTION public.remove_staff(p_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  normalized_email text := lower(btrim(coalesce(p_email, '')));
  target_user uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) OR NOT public.has_mfa_admin_access() THEN
    RAISE EXCEPTION 'MFA-protected administrator access required';
  END IF;
  IF normalized_email = 'arnavgarhwal@gmail.com' THEN
    RAISE EXCEPTION 'The primary administrator cannot be removed';
  END IF;
  SELECT u.id INTO target_user FROM auth.users u WHERE lower(u.email) = normalized_email LIMIT 1;
  IF target_user = auth.uid() THEN
    RAISE EXCEPTION 'You cannot remove your own access';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.staff_invitations WHERE email = normalized_email) THEN
    RAISE EXCEPTION 'Staff member not found';
  END IF;

  IF target_user IS NOT NULL THEN
    DELETE FROM public.user_roles WHERE user_id = target_user;
    DELETE FROM public.mfa_recovery_codes WHERE user_id = target_user;
    DELETE FROM public.mfa_recovery_grants WHERE user_id = target_user;
  END IF;
  DELETE FROM public.staff_invitations WHERE email = normalized_email;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.remove_staff(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.remove_staff(text) TO authenticated;
