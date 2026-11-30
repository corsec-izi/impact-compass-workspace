import { Link } from "@tanstack/react-router";
import { Building2, ChevronRight, Users } from "lucide-react";
import { EmptyState, Panel, Pill } from "@/components/dashboard/primitives";
import { useDashboard } from "@/hooks/use-dashboard";
import { useCopy } from "@/lib/ui-copy";

export function PartnersPage() {
  const { data, dashboard, period } = useDashboard();
  const { c, format } = useCopy();
  const partners = data.organizations
    .map((organization) => {
      const own = dashboard.summaries.filter(
        (item) => item.program.partner_organization_id === organization.organization_id,
      );
      const ids = new Set(own.map((item) => item.program.program_id));
      const reports = data.reports.filter(
        (report) =>
          ids.has(report.program_id) &&
          report.report_year === period.year &&
          report.report_month <= period.month,
      );
      return {
        organization,
        programs: own,
        reach: own.reduce((sum, item) => sum + item.reach, 0),
        services: own.reduce((sum, item) => sum + item.services, 0),
        verified: reports.filter((report) => report.status === "verified").length,
        awaiting: reports.filter(
          (report) => report.status === "submitted" || report.status === "under_review",
        ).length,
      };
    })
    .filter((partner) => partner.programs.length > 0)
    .sort((a, b) => b.reach - a.reach);

  if (!partners.length) return <EmptyState icon={Users} title={c("noMatches")} />;

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        {data.source === "sheet" ? c("sheetSourceNote") : c("partnerViewNote")}
      </p>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {partners.map((partner) => (
          <li key={partner.organization.organization_id} className="min-w-0">
            <Panel className="flex h-full flex-col">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-bold leading-snug">{partner.organization.name}</h2>
                  <p className="text-xs text-muted-foreground">
                    {partner.organization.city}, {partner.organization.province}
                  </p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { label: c("programs"), value: partner.programs.length },
                  { label: c("beneficiaries"), value: partner.reach },
                  { label: c("servicesShort"), value: partner.services },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col-reverse justify-end rounded-xl bg-muted p-2.5"
                  >
                    <dt className="text-[11px] leading-4 text-muted-foreground">{stat.label}</dt>
                    <dd className="text-lg font-bold tabular-nums">{format.number(stat.value)}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <Pill tone="verified">
                  {data.source === "sheet"
                    ? c("reportCount", { count: partner.verified })
                    : c("verifiedCount", { count: partner.verified })}
                </Pill>
                {partner.awaiting > 0 && (
                  <Pill tone="submitted">{c("awaitingCount", { count: partner.awaiting })}</Pill>
                )}
              </div>
              <ul className="mt-3 divide-y divide-border border-t border-border">
                {partner.programs.map((item) => (
                  <li key={item.program.program_id}>
                    <Link
                      to="/programs/$programId"
                      params={{ programId: item.program.program_id }}
                      className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-medium hover:text-primary"
                    >
                      {item.program.name}
                      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </li>
        ))}
      </ul>
    </div>
  );
}
