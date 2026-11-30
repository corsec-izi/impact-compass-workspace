CREATE TABLE public.roles (
  role_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_key text NOT NULL UNIQUE,
  label text NOT NULL,
  scope text NOT NULL CHECK (scope IN ('internal', 'partner', 'read_only')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.roles TO anon, authenticated;
GRANT ALL ON public.roles TO service_role;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.organizations (
  organization_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  organization_type text NOT NULL DEFAULT 'LAZ/NGO',
  legal_status text NOT NULL DEFAULT 'Verified',
  province text NOT NULL,
  city text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.organizations TO authenticated;
GRANT SELECT ON public.organizations TO anon;
GRANT ALL ON public.organizations TO service_role;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  user_role_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.roles(role_id),
  organization_id uuid REFERENCES public.organizations(organization_id),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX user_roles_unique_scope
  ON public.user_roles (auth_user_id, role_id, COALESCE(organization_id, '00000000-0000-0000-0000-000000000000'::uuid));
CREATE INDEX user_roles_auth_user_idx ON public.user_roles (auth_user_id, active);
CREATE INDEX user_roles_organization_idx ON public.user_roles (organization_id, active);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.pillars (
  pillar_id text PRIMARY KEY,
  label text NOT NULL,
  display_order smallint NOT NULL UNIQUE,
  color_token text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pillars TO anon, authenticated;
GRANT ALL ON public.pillars TO service_role;
ALTER TABLE public.pillars ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.programs (
  program_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_code text NOT NULL UNIQUE,
  name text NOT NULL,
  pillar_id text NOT NULL REFERENCES public.pillars(pillar_id),
  partner_organization_id uuid NOT NULL REFERENCES public.organizations(organization_id),
  province text NOT NULL,
  city text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  description text NOT NULL DEFAULT '',
  objectives text NOT NULL DEFAULT '',
  target_beneficiaries integer NOT NULL CHECK (target_beneficiaries >= 0),
  status text NOT NULL CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'active', 'on_hold', 'completed', 'closed')),
  progress_percentage numeric(5,2) NOT NULL DEFAULT 0 CHECK (progress_percentage >= 0),
  is_demo boolean NOT NULL DEFAULT false,
  created_by uuid,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.programs TO authenticated;
GRANT SELECT ON public.programs TO anon;
GRANT ALL ON public.programs TO service_role;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.program_indicators (
  indicator_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.programs(program_id) ON DELETE CASCADE,
  name text NOT NULL,
  unit text NOT NULL,
  baseline numeric(14,2),
  target numeric(14,2) NOT NULL CHECK (target >= 0),
  measurement_type text NOT NULL DEFAULT 'flow' CHECK (measurement_type IN ('flow', 'cumulative')),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (program_id, name)
);
CREATE INDEX program_indicators_program_idx ON public.program_indicators (program_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.program_indicators TO authenticated;
GRANT SELECT ON public.program_indicators TO anon;
GRANT ALL ON public.program_indicators TO service_role;
ALTER TABLE public.program_indicators ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.monthly_reports (
  report_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.programs(program_id),
  report_year smallint NOT NULL CHECK (report_year BETWEEN 2000 AND 2200),
  report_month smallint NOT NULL CHECK (report_month BETWEEN 1 AND 12),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'revision_required', 'verified', 'rejected')),
  activity_summary text NOT NULL DEFAULT '',
  activities_completed text NOT NULL DEFAULT '',
  progress_percentage numeric(5,2) NOT NULL DEFAULT 0 CHECK (progress_percentage >= 0),
  reported_beneficiaries integer CHECK (reported_beneficiaries >= 0),
  cumulative_beneficiaries integer CHECK (cumulative_beneficiaries >= 0),
  services_delivered integer CHECK (services_delivered >= 0),
  challenges text NOT NULL DEFAULT '',
  follow_up_actions text NOT NULL DEFAULT '',
  revision_reason text,
  is_demo boolean NOT NULL DEFAULT false,
  submitted_at timestamptz,
  verified_at timestamptz,
  verified_by uuid,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (program_id, report_year, report_month)
);
CREATE INDEX monthly_reports_period_idx ON public.monthly_reports (report_year, report_month, status);
CREATE INDEX monthly_reports_program_idx ON public.monthly_reports (program_id, report_year DESC, report_month DESC);
GRANT SELECT, INSERT, UPDATE ON public.monthly_reports TO authenticated;
GRANT SELECT ON public.monthly_reports TO anon;
GRANT ALL ON public.monthly_reports TO service_role;
ALTER TABLE public.monthly_reports ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.report_indicator_actuals (
  actual_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES public.monthly_reports(report_id) ON DELETE CASCADE,
  indicator_id uuid NOT NULL REFERENCES public.program_indicators(indicator_id),
  previous_cumulative numeric(14,2),
  current_month_actual numeric(14,2) NOT NULL DEFAULT 0 CHECK (current_month_actual >= 0),
  current_cumulative numeric(14,2) NOT NULL DEFAULT 0 CHECK (current_cumulative >= 0),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (report_id, indicator_id)
);
GRANT SELECT, INSERT, UPDATE ON public.report_indicator_actuals TO authenticated;
GRANT SELECT ON public.report_indicator_actuals TO anon;
GRANT ALL ON public.report_indicator_actuals TO service_role;
ALTER TABLE public.report_indicator_actuals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.beneficiary_services (
  service_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.programs(program_id),
  organization_id uuid NOT NULL REFERENCES public.organizations(organization_id),
  report_id uuid REFERENCES public.monthly_reports(report_id),
  anonymized_identity_key text NOT NULL,
  service_date date NOT NULL,
  service_category text NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (length(anonymized_identity_key) BETWEEN 16 AND 128)
);
CREATE INDEX beneficiary_services_program_date_idx ON public.beneficiary_services (program_id, service_date);
CREATE INDEX beneficiary_services_identity_idx ON public.beneficiary_services (organization_id, anonymized_identity_key);
GRANT SELECT, INSERT, UPDATE ON public.beneficiary_services TO authenticated;
GRANT ALL ON public.beneficiary_services TO service_role;
ALTER TABLE public.beneficiary_services ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.documents (
  document_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.programs(program_id),
  report_id uuid REFERENCES public.monthly_reports(report_id),
  organization_id uuid NOT NULL REFERENCES public.organizations(organization_id),
  storage_path text NOT NULL UNIQUE,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  document_type text NOT NULL DEFAULT 'activity_evidence',
  approved_for_publication boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX documents_program_idx ON public.documents (program_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.documents TO authenticated;
GRANT SELECT ON public.documents TO anon;
GRANT ALL ON public.documents TO service_role;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.media_search_queries (
  query_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_text text NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_search_queries TO authenticated;
GRANT ALL ON public.media_search_queries TO service_role;
ALTER TABLE public.media_search_queries ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.media_articles (
  article_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_url text NOT NULL UNIQUE,
  publisher text NOT NULL,
  headline text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  published_at timestamptz,
  discovered_at timestamptz NOT NULL DEFAULT now(),
  mention_type text NOT NULL CHECK (mention_type IN ('direct', 'contextual', 'unverified')),
  relevance_status text NOT NULL DEFAULT 'pending' CHECK (relevance_status IN ('pending', 'verified', 'rejected')),
  topic text,
  thumbnail_url text,
  duplicate_of uuid REFERENCES public.media_articles(article_id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_articles_published_idx ON public.media_articles (published_at DESC);
CREATE INDEX media_articles_status_idx ON public.media_articles (relevance_status, discovered_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_articles TO authenticated;
GRANT ALL ON public.media_articles TO service_role;
ALTER TABLE public.media_articles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.media_sync_logs (
  sync_log_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL CHECK (status IN ('running', 'succeeded', 'skipped', 'failed')),
  provider text,
  queries_count integer NOT NULL DEFAULT 0 CHECK (queries_count >= 0),
  articles_discovered integer NOT NULL DEFAULT 0 CHECK (articles_discovered >= 0),
  detail text NOT NULL DEFAULT '',
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
GRANT SELECT ON public.media_sync_logs TO authenticated;
GRANT ALL ON public.media_sync_logs TO service_role;
ALTER TABLE public.media_sync_logs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.audit_logs (
  audit_log_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  program_id uuid REFERENCES public.programs(program_id),
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_program_time_idx ON public.audit_logs (program_id, created_at DESC);
GRANT SELECT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role_key text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.roles r ON r.role_id = ur.role_id
    WHERE ur.auth_user_id = _user_id AND ur.active AND r.role_key = _role_key
  )
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_organization(_user_id uuid, _organization_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _organization_id IS NOT NULL AND (
    public.has_role(_user_id, 'ulz_super_admin') OR public.has_role(_user_id, 'ulz_manager')
    OR public.has_role(_user_id, 'program_officer') OR public.has_role(_user_id, 'monitoring_officer')
    OR public.has_role(_user_id, 'executive')
    OR EXISTS (
      SELECT 1 FROM public.user_roles ur
      JOIN public.roles r ON r.role_id = ur.role_id
      WHERE ur.auth_user_id = _user_id AND ur.organization_id = _organization_id AND ur.active
        AND r.role_key IN ('partner_admin', 'partner_staff')
    )
  )
$$;
REVOKE ALL ON FUNCTION public.can_access_organization(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_organization(uuid, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_program(_user_id uuid, _program_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.programs p
    WHERE p.program_id = _program_id AND p.deleted_at IS NULL
      AND (
        public.has_role(_user_id, 'ulz_super_admin') OR public.has_role(_user_id, 'ulz_manager')
        OR public.has_role(_user_id, 'program_officer') OR public.has_role(_user_id, 'monitoring_officer')
        OR public.has_role(_user_id, 'executive')
        OR ((public.has_role(_user_id, 'partner_admin') OR public.has_role(_user_id, 'partner_staff'))
          AND public.can_access_organization(_user_id, p.partner_organization_id))
      )
  )
$$;
REVOKE ALL ON FUNCTION public.can_access_program(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_program(uuid, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_report(_user_id uuid, _report_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.monthly_reports mr
    WHERE mr.report_id = _report_id AND public.can_access_program(_user_id, mr.program_id)
  )
$$;
REVOKE ALL ON FUNCTION public.can_access_report(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_report(uuid, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_document_path(_user_id uuid, _object_path text)
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  organization_segment text := split_part(_object_path, '/', 1);
  program_segment text := split_part(_object_path, '/', 2);
  parsed_organization uuid;
  parsed_program uuid;
BEGIN
  IF organization_segment !~ '^[0-9a-fA-F-]{36}$' OR program_segment !~ '^[0-9a-fA-F-]{36}$' THEN
    RETURN false;
  END IF;
  parsed_organization := organization_segment::uuid;
  parsed_program := program_segment::uuid;
  RETURN EXISTS (
    SELECT 1 FROM public.programs p
    WHERE p.program_id = parsed_program AND p.partner_organization_id = parsed_organization
      AND public.can_access_program(_user_id, p.program_id)
  );
END;
$$;
REVOKE ALL ON FUNCTION public.can_access_document_path(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_document_path(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.require_report_revision_reason()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.status IN ('revision_required', 'rejected') AND NULLIF(trim(NEW.revision_reason), '') IS NULL THEN
    RAISE EXCEPTION 'A reason is required when requesting a revision or rejecting a report';
  END IF;
  IF NEW.status = 'verified' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
    NEW.verified_at := COALESCE(NEW.verified_at, now());
    NEW.verified_by := COALESCE(NEW.verified_by, auth.uid());
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER monthly_reports_require_reason
  BEFORE INSERT OR UPDATE OF status, revision_reason ON public.monthly_reports
  FOR EACH ROW EXECUTE FUNCTION public.require_report_revision_reason();

CREATE OR REPLACE FUNCTION public.write_impact_audit_log()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  old_row jsonb;
  new_row jsonb := to_jsonb(NEW);
  entity_id_value uuid;
  program_id_value uuid;
BEGIN
  IF TG_OP = 'UPDATE' THEN old_row := to_jsonb(OLD); END IF;
  IF TG_TABLE_NAME = 'programs' THEN
    entity_id_value := (new_row ->> 'program_id')::uuid;
    program_id_value := entity_id_value;
  ELSE
    entity_id_value := (new_row ->> 'report_id')::uuid;
    program_id_value := (new_row ->> 'program_id')::uuid;
  END IF;
  INSERT INTO public.audit_logs (actor_user_id, action, entity_type, entity_id, program_id, old_data, new_data)
  VALUES (auth.uid(), lower(TG_OP), TG_TABLE_NAME, entity_id_value, program_id_value, old_row, new_row);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.write_impact_audit_log() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.write_impact_audit_log() TO service_role;
CREATE TRIGGER programs_audit_changes AFTER INSERT OR UPDATE ON public.programs
  FOR EACH ROW EXECUTE FUNCTION public.write_impact_audit_log();
CREATE TRIGGER reports_audit_changes AFTER INSERT OR UPDATE ON public.monthly_reports
  FOR EACH ROW EXECUTE FUNCTION public.write_impact_audit_log();

CREATE POLICY roles_readable ON public.roles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY roles_manageable_by_admin ON public.roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin'));
CREATE POLICY organizations_demo_read ON public.organizations FOR SELECT TO anon, authenticated USING (is_demo);
CREATE POLICY organizations_scoped_read ON public.organizations FOR SELECT TO authenticated
  USING (public.can_access_organization(auth.uid(), organization_id));
CREATE POLICY organizations_insert_by_management ON public.organizations FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager'));
CREATE POLICY organizations_update_by_management ON public.organizations FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager'))
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager'));
CREATE POLICY organizations_delete_by_admin ON public.organizations FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin'));

CREATE POLICY user_roles_read_own_or_admin ON public.user_roles FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid() OR public.has_role(auth.uid(), 'ulz_super_admin'));
CREATE POLICY user_roles_assignable_by_admin ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin'));
CREATE POLICY user_roles_update_by_admin ON public.user_roles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin'));
CREATE POLICY user_roles_delete_by_admin ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin'));

CREATE POLICY pillars_readable ON public.pillars FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY pillars_manage_by_admin ON public.pillars FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager'))
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager'));

CREATE POLICY programs_demo_read ON public.programs FOR SELECT TO anon, authenticated USING (is_demo AND deleted_at IS NULL);
CREATE POLICY programs_scoped_read ON public.programs FOR SELECT TO authenticated
  USING (public.can_access_program(auth.uid(), program_id));
CREATE POLICY programs_insert_authorized ON public.programs FOR INSERT TO authenticated
  WITH CHECK (
    (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager') OR public.has_role(auth.uid(), 'program_officer'))
    OR ((public.has_role(auth.uid(), 'partner_admin') OR public.has_role(auth.uid(), 'partner_staff'))
      AND public.can_access_organization(auth.uid(), partner_organization_id)
      AND status IN ('draft', 'submitted'))
  );
CREATE POLICY programs_update_authorized ON public.programs FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager') OR public.has_role(auth.uid(), 'program_officer')
    OR ((public.has_role(auth.uid(), 'partner_admin') OR public.has_role(auth.uid(), 'partner_staff'))
      AND public.can_access_organization(auth.uid(), partner_organization_id)
      AND status IN ('draft', 'revision_required'))
  )
  WITH CHECK (
    (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager') OR public.has_role(auth.uid(), 'program_officer'))
    OR ((public.has_role(auth.uid(), 'partner_admin') OR public.has_role(auth.uid(), 'partner_staff'))
      AND public.can_access_organization(auth.uid(), partner_organization_id)
      AND status IN ('draft', 'submitted', 'revision_required'))
  );
CREATE POLICY programs_delete_by_admin ON public.programs FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin'));

CREATE POLICY indicators_demo_read ON public.program_indicators FOR SELECT TO anon, authenticated USING (is_demo);
CREATE POLICY indicators_scoped_read ON public.program_indicators FOR SELECT TO authenticated
  USING (public.can_access_program(auth.uid(), program_id));
CREATE POLICY indicators_insert_authorized ON public.program_indicators FOR INSERT TO authenticated
  WITH CHECK (
    NOT is_demo AND public.can_access_program(auth.uid(), program_id)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff'))
  );
CREATE POLICY indicators_update_authorized ON public.program_indicators FOR UPDATE TO authenticated
  USING (public.can_access_program(auth.uid(), program_id)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff')))
  WITH CHECK (NOT is_demo AND public.can_access_program(auth.uid(), program_id));
CREATE POLICY indicators_delete_by_management ON public.program_indicators FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'program_officer'));

CREATE POLICY reports_demo_read ON public.monthly_reports FOR SELECT TO anon, authenticated USING (is_demo);
CREATE POLICY reports_scoped_read ON public.monthly_reports FOR SELECT TO authenticated
  USING (public.can_access_program(auth.uid(), program_id));
CREATE POLICY reports_insert_authorized ON public.monthly_reports FOR INSERT TO authenticated
  WITH CHECK (
    NOT is_demo AND public.can_access_program(auth.uid(), program_id)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff'))
    AND status IN ('draft', 'submitted')
  );
CREATE POLICY reports_update_by_partner_or_reviewer ON public.monthly_reports FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer')
    OR (public.can_access_program(auth.uid(), program_id)
      AND (public.has_role(auth.uid(), 'partner_admin') OR public.has_role(auth.uid(), 'partner_staff'))
      AND status IN ('draft', 'revision_required'))
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer')
    OR (NOT is_demo AND public.can_access_program(auth.uid(), program_id)
      AND (public.has_role(auth.uid(), 'partner_admin') OR public.has_role(auth.uid(), 'partner_staff'))
      AND status IN ('draft', 'submitted', 'revision_required'))
  );

CREATE POLICY actuals_demo_read ON public.report_indicator_actuals FOR SELECT TO anon, authenticated USING (is_demo);
CREATE POLICY actuals_scoped_read ON public.report_indicator_actuals FOR SELECT TO authenticated
  USING (public.can_access_report(auth.uid(), report_id));
CREATE POLICY actuals_insert_authorized ON public.report_indicator_actuals FOR INSERT TO authenticated
  WITH CHECK (NOT is_demo AND public.can_access_report(auth.uid(), report_id)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff')));
CREATE POLICY actuals_update_authorized ON public.report_indicator_actuals FOR UPDATE TO authenticated
  USING (public.can_access_report(auth.uid(), report_id)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff')))
  WITH CHECK (NOT is_demo AND public.can_access_report(auth.uid(), report_id));

CREATE POLICY beneficiary_services_scoped_read ON public.beneficiary_services FOR SELECT TO authenticated
  USING (public.can_access_program(auth.uid(), program_id)
    AND organization_id = (SELECT p.partner_organization_id FROM public.programs p WHERE p.program_id = program_id));
CREATE POLICY beneficiary_services_insert_authorized ON public.beneficiary_services FOR INSERT TO authenticated
  WITH CHECK (public.can_access_program(auth.uid(), program_id)
    AND organization_id = (SELECT p.partner_organization_id FROM public.programs p WHERE p.program_id = program_id)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff')));

CREATE POLICY documents_demo_read ON public.documents FOR SELECT TO anon, authenticated
  USING (is_demo AND approved_for_publication);
CREATE POLICY documents_scoped_read ON public.documents FOR SELECT TO authenticated
  USING (public.can_access_program(auth.uid(), program_id));
CREATE POLICY documents_insert_authorized ON public.documents FOR INSERT TO authenticated
  WITH CHECK (NOT is_demo AND public.can_access_program(auth.uid(), program_id)
    AND organization_id = (SELECT p.partner_organization_id FROM public.programs p WHERE p.program_id = program_id)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff')));
CREATE POLICY documents_update_by_management ON public.documents FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer'));
CREATE POLICY documents_delete_by_management ON public.documents FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager'));

CREATE POLICY media_queries_read_by_management ON public.media_search_queries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'monitoring_officer')
    OR public.has_role(auth.uid(), 'executive'));
CREATE POLICY media_queries_manage_by_admin ON public.media_search_queries FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin'));
CREATE POLICY media_articles_read_by_management ON public.media_articles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'monitoring_officer')
    OR public.has_role(auth.uid(), 'executive'));
CREATE POLICY media_articles_insert_by_management ON public.media_articles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer'));
CREATE POLICY media_articles_update_by_management ON public.media_articles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer'))
  WITH CHECK (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer'));
CREATE POLICY media_articles_delete_by_admin ON public.media_articles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin'));
CREATE POLICY media_sync_logs_read_by_management ON public.media_sync_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer') OR public.has_role(auth.uid(), 'executive'));

CREATE POLICY audit_logs_read_by_authorized ON public.audit_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
    OR public.has_role(auth.uid(), 'monitoring_officer')
    OR (program_id IS NOT NULL AND public.can_access_program(auth.uid(), program_id)));

CREATE POLICY ulz_program_docs_read ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'ulz-program-docs' AND public.can_access_document_path(auth.uid(), name));
CREATE POLICY ulz_program_docs_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ulz-program-docs' AND public.can_access_document_path(auth.uid(), name)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')
      OR public.has_role(auth.uid(), 'partner_staff')));
CREATE POLICY ulz_program_docs_update ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'ulz-program-docs' AND public.can_access_document_path(auth.uid(), name))
  WITH CHECK (bucket_id = 'ulz-program-docs' AND public.can_access_document_path(auth.uid(), name));
CREATE POLICY ulz_program_docs_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'ulz-program-docs' AND public.can_access_document_path(auth.uid(), name)
    AND (public.has_role(auth.uid(), 'ulz_super_admin') OR public.has_role(auth.uid(), 'ulz_manager')
      OR public.has_role(auth.uid(), 'program_officer') OR public.has_role(auth.uid(), 'partner_admin')));

INSERT INTO public.roles (role_id, role_key, label, scope) VALUES
  ('30000000-0000-0000-0000-000000000001', 'ulz_super_admin', 'ULZ Super Admin', 'internal'),
  ('30000000-0000-0000-0000-000000000002', 'ulz_manager', 'ULZ Manager', 'internal'),
  ('30000000-0000-0000-0000-000000000003', 'program_officer', 'Program Officer', 'internal'),
  ('30000000-0000-0000-0000-000000000004', 'monitoring_officer', 'Monitoring Officer', 'internal'),
  ('30000000-0000-0000-0000-000000000005', 'partner_admin', 'Partner Admin', 'partner'),
  ('30000000-0000-0000-0000-000000000006', 'partner_staff', 'Partner Staff', 'partner'),
  ('30000000-0000-0000-0000-000000000007', 'executive', 'Executive', 'read_only');

INSERT INTO public.pillars (pillar_id, label, display_order, color_token) VALUES
  ('education', 'Education', 1, 'pillar-education'),
  ('healthcare', 'Healthcare', 2, 'pillar-healthcare'),
  ('economic_empowerment', 'Economic Empowerment', 3, 'pillar-economic'),
  ('dawah', 'Da''wah', 4, 'pillar-dawah'),
  ('humanitarian', 'Humanitarian & Disaster Response', 5, 'pillar-humanitarian');

INSERT INTO public.organizations (organization_id, name, organization_type, legal_status, province, city, is_demo) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Yayasan Cerdas Bersama', 'LAZ', 'Verified', 'Daerah Istimewa Yogyakarta', 'Yogyakarta', true),
  ('10000000-0000-0000-0000-000000000002', 'Lembaga Sehat Nusantara', 'NGO', 'Verified', 'Jawa Tengah', 'Semarang', true),
  ('10000000-0000-0000-0000-000000000003', 'Mitra UMKM Mandiri', 'LAZ', 'Verified', 'Jawa Barat', 'Bandung', true),
  ('10000000-0000-0000-0000-000000000004', 'Rumah Peduli Umat', 'NGO', 'Verified', 'DKI Jakarta', 'Jakarta Selatan', true),
  ('10000000-0000-0000-0000-000000000005', 'Sahabat Kemanusiaan', 'LAZ', 'Verified', 'Sumatera Barat', 'Padang', true);

INSERT INTO public.programs (program_id, program_code, name, pillar_id, partner_organization_id, province, city, start_date, end_date, description, objectives, target_beneficiaries, status, progress_percentage, is_demo) VALUES
  ('20000000-0000-0000-0000-000000000001', 'EDU-2026-001', 'Beasiswa Langkah Cendekia', 'education', '10000000-0000-0000-0000-000000000001', 'Daerah Istimewa Yogyakarta', 'Yogyakarta', '2026-01-01', '2026-12-31', 'Pendampingan pendidikan dan beasiswa bagi pelajar dari keluarga prasejahtera.', 'Mendukung keberlanjutan belajar dan capaian pendidikan pelajar.', 1200, 'active', 68, true),
  ('20000000-0000-0000-0000-000000000002', 'HEA-2026-002', 'Klinik Sehat Bergerak', 'healthcare', '10000000-0000-0000-0000-000000000002', 'Jawa Tengah', 'Semarang', '2026-01-01', '2026-12-31', 'Layanan pemeriksaan dan edukasi kesehatan keliling untuk komunitas.', 'Memperluas akses pemeriksaan dasar dan edukasi kesehatan.', 3500, 'active', 72, true),
  ('20000000-0000-0000-0000-000000000003', 'ECO-2026-003', 'UMKM Tumbuh Mandiri', 'economic_empowerment', '10000000-0000-0000-0000-000000000003', 'Jawa Barat', 'Bandung', '2026-01-01', '2026-12-31', 'Pendampingan usaha mikro melalui pelatihan, konsultasi, dan akses jejaring.', 'Meningkatkan kapasitas usaha dan keberlanjutan pelaku UMKM.', 480, 'active', 61, true),
  ('20000000-0000-0000-0000-000000000004', 'DAW-2026-004', 'Majelis Qur’an Komunitas', 'dawah', '10000000-0000-0000-0000-000000000004', 'DKI Jakarta', 'Jakarta Selatan', '2026-01-01', '2026-12-31', 'Kegiatan pembelajaran Al-Qur’an dan penguatan komunitas.', 'Memperluas akses pembelajaran keagamaan yang berkelanjutan.', 1600, 'active', 74, true),
  ('20000000-0000-0000-0000-000000000005', 'HUM-2026-005', 'Respons Tanggap Banjir', 'humanitarian', '10000000-0000-0000-0000-000000000005', 'Sumatera Barat', 'Padang', '2026-01-01', '2026-08-31', 'Dukungan tanggap darurat dan pemulihan bagi warga terdampak bencana.', 'Menjangkau kebutuhan dasar dan mendukung pemulihan komunitas.', 2200, 'completed', 100, true),
  ('20000000-0000-0000-0000-000000000006', 'EDU-2026-006', 'Ruang Belajar Bersama', 'education', '10000000-0000-0000-0000-000000000001', 'Daerah Istimewa Yogyakarta', 'Sleman', '2026-02-01', '2026-12-31', 'Kelas literasi dan dukungan belajar berbasis komunitas.', 'Meningkatkan akses belajar dan partisipasi pelajar.', 900, 'active', 57, true),
  ('20000000-0000-0000-0000-000000000007', 'HEA-2026-007', 'Pos Sehat Perempuan', 'healthcare', '10000000-0000-0000-0000-000000000002', 'Jawa Tengah', 'Salatiga', '2026-01-15', '2026-09-30', 'Edukasi dan pemeriksaan kesehatan komunitas untuk perempuan.', 'Meningkatkan akses informasi dan layanan kesehatan dasar.', 1100, 'completed', 100, true),
  ('20000000-0000-0000-0000-000000000008', 'ECO-2026-008', 'Pendampingan Usaha Perempuan', 'economic_empowerment', '10000000-0000-0000-0000-000000000003', 'Jawa Barat', 'Cimahi', '2026-03-01', '2026-12-31', 'Pendampingan keterampilan dan penguatan jejaring usaha komunitas.', 'Mendukung kemandirian dan ketahanan usaha perempuan.', 360, 'under_review', 32, true);

INSERT INTO public.program_indicators (program_id, name, unit, baseline, target, measurement_type, is_demo) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Pelajar menerima dukungan pendidikan', 'pelajar', 0, 1200, 'cumulative', true),
  ('20000000-0000-0000-0000-000000000001', 'Sesi pendampingan belajar', 'sesi', 0, 240, 'flow', true),
  ('20000000-0000-0000-0000-000000000002', 'Pemeriksaan kesehatan diberikan', 'kunjungan', 0, 3500, 'flow', true),
  ('20000000-0000-0000-0000-000000000003', 'Pelaku UMKM didampingi', 'pelaku usaha', 0, 480, 'cumulative', true),
  ('20000000-0000-0000-0000-000000000004', 'Sesi pembelajaran Al-Qur’an', 'sesi', 0, 300, 'flow', true),
  ('20000000-0000-0000-0000-000000000005', 'Warga terdampak terjangkau', 'orang', 0, 2200, 'cumulative', true),
  ('20000000-0000-0000-0000-000000000007', 'Edukasi kesehatan komunitas', 'sesi', 0, 180, 'flow', true),
  ('20000000-0000-0000-0000-000000000008', 'Usaha perempuan didampingi', 'usaha', 0, 360, 'cumulative', true);

WITH month_values AS (
  SELECT generate_series(1, 11)::smallint AS report_month
), progress_rows AS (
  SELECT p.program_id, p.status AS program_status, p.target_beneficiaries, p.pillar_id,
    m.report_month,
    LEAST(p.target_beneficiaries,
      FLOOR(p.target_beneficiaries * LEAST(1::numeric,
        m.report_month::numeric / CASE WHEN p.status = 'completed' THEN 9 ELSE 12 END
      ) * CASE WHEN p.status = 'completed' THEN 1 ELSE 0.82 END)::integer
    ) AS cumulative_value
  FROM public.programs p
  CROSS JOIN month_values m
  WHERE p.is_demo
), report_rows AS (
  SELECT pr.*,
    LAG(pr.cumulative_value, 1, 0) OVER (PARTITION BY pr.program_id ORDER BY pr.report_month) AS previous_value
  FROM progress_rows pr
)
INSERT INTO public.monthly_reports (
  program_id, report_year, report_month, status, activity_summary, activities_completed,
  progress_percentage, reported_beneficiaries, cumulative_beneficiaries, services_delivered,
  challenges, follow_up_actions, is_demo, submitted_at, verified_at
)
SELECT rr.program_id, 2026, rr.report_month,
  CASE
    WHEN rr.report_month <= 9 THEN 'verified'
    WHEN rr.report_month = 10 AND rr.program_status = 'active' THEN 'under_review'
    WHEN rr.report_month = 11 AND rr.program_status IN ('active', 'under_review') THEN 'submitted'
    ELSE 'draft'
  END,
  'Laporan demonstrasi untuk periode ' || rr.report_month || ' tahun 2026.',
  'Kegiatan program dan tindak lanjut komunitas telah dicatat untuk contoh tampilan.',
  CASE WHEN rr.target_beneficiaries = 0 THEN 0
    ELSE ROUND(rr.cumulative_value::numeric / rr.target_beneficiaries * 100, 1) END,
  GREATEST(0, rr.cumulative_value - rr.previous_value),
  rr.cumulative_value,
  GREATEST(0, rr.cumulative_value - rr.previous_value) *
    CASE rr.pillar_id WHEN 'healthcare' THEN 2 WHEN 'humanitarian' THEN 3 ELSE 1 END,
  '', '', true,
  make_date(2026, rr.report_month::integer, 25)::timestamptz,
  CASE WHEN rr.report_month <= 9 THEN make_date(2026, rr.report_month::integer, 28)::timestamptz ELSE NULL END
FROM report_rows rr;

INSERT INTO public.media_search_queries (query_text) VALUES
  ('"ULZ Permata Bank Syariah"'),
  ('"ULZ Permata Syariah"'),
  ('"Unit Layanan Zakat Permata Bank Syariah"'),
  ('"Permata Bank Syariah" zakat');