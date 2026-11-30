DROP POLICY beneficiary_services_scoped_read ON public.beneficiary_services;
CREATE POLICY beneficiary_services_scoped_read ON public.beneficiary_services FOR SELECT TO authenticated
  USING (
    public.can_access_program(auth.uid(), beneficiary_services.program_id)
    AND beneficiary_services.organization_id = (
      SELECT p.partner_organization_id FROM public.programs p
      WHERE p.program_id = beneficiary_services.program_id
    )
  );
DROP POLICY beneficiary_services_insert_authorized ON public.beneficiary_services;
CREATE POLICY beneficiary_services_insert_authorized ON public.beneficiary_services FOR INSERT TO authenticated
  WITH CHECK (
    public.can_access_program(auth.uid(), beneficiary_services.program_id)
    AND beneficiary_services.organization_id = (
      SELECT p.partner_organization_id FROM public.programs p
      WHERE p.program_id = beneficiary_services.program_id
    )
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff'))
  );
DROP POLICY documents_insert_authorized ON public.documents;
CREATE POLICY documents_insert_authorized ON public.documents FOR INSERT TO authenticated
  WITH CHECK (
    NOT documents.is_demo
    AND public.can_access_program(auth.uid(), documents.program_id)
    AND documents.organization_id = (
      SELECT p.partner_organization_id FROM public.programs p
      WHERE p.program_id = documents.program_id
    )
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff'))
  );