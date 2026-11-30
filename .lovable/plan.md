# ULZ Impact Dashboard

## Build plan

1. Replace the template with the ULZ management workspace: a responsive left navigation, reporting-period controls, and an executive overview focused only on program impact.
2. Add Lovable Cloud sign-in and a normalized data model for organizations, roles, programs, indicators, reports, beneficiary services, documentation, and media monitoring. Keep roles in a protected role table; do not create extra user profile records.
3. Build the management and partner workspaces, including program portfolio/detail, partner records, monthly reports, report review, impact analytics, geographic coverage, and the simplified quick-action workflow.
4. Make impact totals derive from stored records; separate unique people from service interactions, exclude unverified results from official totals, and label all seeded examples as demo data.
5. Add guided program/report entry, duplicate/template helpers, documentation upload, and an Excel import preview. Keep media monitoring in an honest setup state until an authorized search provider is configured; do not invent articles or coverage.
6. Verify navigation, key data-entry and review flows, mobile layout, route metadata, and the app’s current build/test signals.

## Technical details

- Use TanStack Start file routes, reusable UI patterns, semantic design tokens, and Cloud-backed records with explicit grants and row-level access rules.
- Keep beneficiary identities out of management reporting; use aggregate or anonymized values and avoid summing cross-program unique counts without deduplication.
- Do not display funding or financial performance data.