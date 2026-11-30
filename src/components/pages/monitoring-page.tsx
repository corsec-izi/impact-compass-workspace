import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ClipboardCheck, Info } from "lucide-react";
import { EmptyState, Panel, SegmentedControl } from "@/components/dashboard/primitives";
import { StatusPill } from "@/components/dashboard/status-pill";
import { useDashboard } from "@/hooks/use-dashboard";
import { useCopy } from "@/lib/ui-copy";

type Filter = "awaiting" | "verified" | "all";

export function MonitoringPage() {
  const { data, dashboard, period } = useDashboard();
  const { c, format } = useCopy();
  const fromSheet = data.source === "sheet";
  const [chosen, setFilter] = useState<Filter>("awaiting");
  const filter: Filter = fromSheet ? "all" : chosen;
  const programs = new Map(
    dashboard.summaries.map((item) => [item.program.program_id, item.program]),
  );
  const partners = new Map(data.organizations.map((item) => [item.organization_id, item.name]));
  const rows = data.reports
    .filter((report) => {
      if (!programs.has(report.program_id) || report.status === "draft") return false;
      if (report.report_year !== period.year || report.report_month > period.month) return false;
      if (filter === "verified") return report.status === "verified";
      if (filter === "awaiting")
        return report.status === "submitted" || report.status === "under_review";
      return true;
    })
    .sort(
      (a, b) =>
        b.report_month - a.report_month ||
        (programs.get(a.program_id)?.name ?? "").localeCompare(
          programs.get(b.program_id)?.name ?? "",
        ),
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {fromSheet ? (
          <span />
        ) : (
          <SegmentedControl<Filter>
            label={c("status")}
            value={filter}
            onChange={setFilter}
            options={[
              { value: "awaiting", label: c("filterAwaiting") },
              { value: "verified", label: c("filterVerified") },
              { value: "all", label: c("filterAll") },
            ]}
          />
        )}
        <p className="text-xs text-muted-foreground" role="status">
          {c("reportCount", { count: rows.length })}
        </p>
      </div>
      <p className="flex items-start gap-2 rounded-xl bg-accent px-3 py-2.5 text-xs leading-5 text-accent-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {fromSheet ? c("sheetSourceNote") : c("reviewNeedsSignIn")}
      </p>
      {dashboard.attention.missing > 0 && (
        <p className="rounded-xl bg-warning/18 px-3 py-2.5 text-xs font-semibold text-warning-strong">
          {c("missingTitle")}: {c("missingNote", { count: dashboard.attention.missing })}
        </p>
      )}
      {rows.length ? (
        <Panel className="py-2">
          <ul className="divide-y divide-border">
            {rows.map((report) => {
              const program = programs.get(report.program_id);
              if (!program) return null;
              return (
                <li
                  key={report.report_id}
                  className="grid grid-cols-3 items-center gap-x-4 gap-y-2 py-3 md:grid-cols-[minmax(0,1.6fr)_90px_120px_100px_150px]"
                >
                  <div className="col-span-2 min-w-0 md:col-span-1">
                    <Link
                      to="/programs/$programId"
                      params={{ programId: program.program_id }}
                      className="text-sm font-semibold hover:text-primary hover:underline"
                    >
                      {program.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {partners.get(program.partner_organization_id)}
                    </p>
                  </div>
                  <p className="text-sm">{format.month(report.report_month, "long")}</p>
                  <p className="text-sm tabular-nums">
                    {report.reported_beneficiaries == null
                      ? "-"
                      : format.number(report.reported_beneficiaries)}
                    <span className="block text-[11px] text-muted-foreground">{c("reach")}</span>
                  </p>
                  <p className="text-sm tabular-nums">
                    {report.services_delivered == null
                      ? "-"
                      : format.number(report.services_delivered)}
                    <span className="block text-[11px] text-muted-foreground">
                      {c("servicesShort")}
                    </span>
                  </p>
                  <div className="col-start-3 row-start-1 justify-self-end md:col-start-auto md:row-start-auto md:justify-self-start">
                    {!fromSheet && <StatusPill status={report.status} />}
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      ) : (
        <EmptyState icon={ClipboardCheck} title={c("noReports")} />
      )}
    </div>
  );
}
