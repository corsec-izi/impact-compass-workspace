# ULZ Impact Dashboard

## Build plan

1. Replace the template with the ULZ management workspace: responsive navigation, reporting-period controls, and an impact-only overview.
2. Add Lovable Cloud sign-in and a minimal protected access mapping with `auth_user_id`, `role_id`, and `organization_id` when applicable. Do not create profile pages, profile records, or personal preference records.
3. Prioritize the Management Overview, Program Portfolio, Program Detail, and Monthly Monitoring interfaces. Build admin work around reviewing, verifying, and monitoring partner-submitted information; keep partner access scoped to its own organization.
4. Make simplified entry a core principle: use short progressive forms, autofill, reusable indicators, draft saving, report duplication, and a consolidated verification screen. Make impact totals derive from records, distinguish unique people from service interactions, exclude unverified results from official totals, and label any seeded examples as demo data.
5. Keep Media Coverage as a dedicated module with a genuine scheduled refresh every 12 hours. Require an authorized external news provider configuration; show setup status and never invent articles or coverage when configuration is absent.
6. Add documentation upload and a guided Excel import preview without allowing unvalidated imports into official totals. Exclude all funding amounts, budgets, transactions, and Rupiah values from every dashboard and report.
7. Verify navigation, key data-entry and review flows, mobile layout, route metadata, and the app’s current build/test signals.

## Technical details

- Use TanStack Start file routes, reusable UI patterns, semantic design tokens, and Cloud-backed records with explicit grants and row-level access rules.
- Store role and organization bindings separately from user profile data; enforce organization scope in database access rules.
- Keep beneficiary identities out of management reporting; use aggregate or anonymized values and avoid summing cross-program unique counts without deduplication.
- Keep every metric program-impact focused; never display funding, budgets, transactions, financial performance, or Rupiah values.
- Invoke media refresh twice daily through the scheduled server route; do not report live discovery until a news provider is configured.