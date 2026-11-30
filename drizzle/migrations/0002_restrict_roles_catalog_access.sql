REVOKE ALL ON TABLE public.roles FROM anon, PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.roles TO authenticated;
GRANT ALL ON TABLE public.roles TO service_role;
DROP POLICY IF EXISTS roles_readable ON public.roles;
CREATE POLICY roles_readable_by_assigned_user
ON public.roles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), role_key));