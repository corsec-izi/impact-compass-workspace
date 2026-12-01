import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  Layers,
  MapPin,
  SearchX,
  Target,
  UsersRound,
  Activity,
  Building2,
} from "lucide-react";
import {
  EmptyState,
  Meter,
  Panel,
  PanelHeader,
  pillarStyle,
} from "@/components/dashboard/primitives";
import { PhotoGrid } from "@/components/dashboard/photo-grid";
import { StatusPill } from "@/components/dashboard/status-pill";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { translatePillarName } from "@/components/language-provider";
import { useDashboard } from "@/hooks/use-dashboard";
import { monthlyTrend, programSummary } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";

export function ProgramDetailPage({ programId }: { programId: string }) {
  const { data, period } = useDashboard();
  const { c, format, locale } = useCopy();
  const program = data.programs.find(
    (item) => item.program_id === programId && item.status !== "draft",
  );
  const back = (
    <Link
      to="/programs"
      className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {c("backToPrograms")}
    </Link>
  );
  if (!program) {
    return (
      <div className="space-y-4">
        {back}
        <EmptyState icon={SearchX} title={c("programNotFound")} />
      </div>
    );
  }

  const reports = data.reports.filter((item) => item.program_id === program.program_id);
  const summary = programSummary(program, reports, period);
  const history = reports
    .filter(
      (item) =>
        item.report_year === period.year &&
        item.report_month <= period.month &&
        item.status !== "draft",
    )
    .sort((a, b) => b.report_month - a.report_month);
  const verified = history
    .filter((item) => item.status === "verified")
    .map((item) => item.report_month);
  const trend = verified.length
    ? monthlyTrend(reports, { year: period.year, month: Math.max(...verified) })
    : [];
  const fromSheet = data.source === "sheet";
  const photos = data.documents.filter(
    (item) => item.program_id === program.program_id && item.approved_for_publication,
  );
  const indicators = data.indicators.filter((item) => item.program_id === program.program_id);
  const partner = data.organizations.find(
    (item) => item.organization_id === program.partner_organization_id,
  );
  const pillar = data.pillars.find((item) => item.pillar_id === program.pillar_id);
  const style = pillarStyle(program.pillar_id);
  const stats = [
    { icon: UsersRound, label: c("verifiedReach"), value: format.number(summary.reach) },
    {
      icon: Target,
      label: c("achievement"),
      value: summary.achievement === null ? "-" : `${summary.achievement}%`,
    },
    { icon: Layers, label: c("services"), value: format.number(summary.services) },
    ...(fromSheet ? [] : [{ icon: Activity, label: c("progress"), value: `${summary.progress}%` }]),
  ];
  const day = (value: string) => format.date(`${value.slice(0, 10)}T00:00:00+07:00`);

  return (
    <div className="space-y-4">
      {back}
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          {pillar && (
            <span className={`text-xs font-bold ${style.text}`}>
              {translatePillarName(pillar.label, locale)}
            </span>
          )}
          {program.program_code && (
            <span className="text-xs text-muted-foreground">{program.program_code}</span>
          )}
          <StatusPill status={program.status} />
        </div>
        <h2 className="mt-2 text-2xl font-bold leading-snug">{program.name}</h2>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{c("partner")}:</span>
            {partner?.name ?? "-"}
          </li>
          <li className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{c("location")}:</span>
            {program.city}, {program.province}
          </li>
          {program.start_date && program.end_date && (
            <li className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">{c("timeline")}:</span>
              {day(program.start_date)} - {day(program.end_date)}
            </li>
          )}
        </ul>
      </Panel>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)]"
          >
            <stat.icon className="h-5 w-5 text-primary" aria-hidden="true" />
            <div className="flex flex-col-reverse">
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="text-2xl font-bold tabular-nums">{stat.value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title={c("trendTitle")} />
          <TrendChart data={trend} />
          {data.source !== "sheet" && (
            <p className="mt-3 text-[11px] text-muted-foreground">{c("trendHelp")}</p>
          )}
        </Panel>
        <Panel className="space-y-5">
          <div>
            <h3 className="text-sm font-bold">{c("about")}</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              {program.description || "-"}
            </p>
          </div>
          {program.objectives && (
            <div>
              <h3 className="text-sm font-bold">{c("objectives")}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{program.objectives}</p>
            </div>
          )}
          {!fromSheet && (
            <div>
              <h3 className="text-sm font-bold">{c("indicators")}</h3>
              {indicators.length ? (
                <ul className="mt-2 space-y-2">
                  {indicators.map((item) => (
                    <li key={item.indicator_id} className="rounded-xl bg-muted px-3 py-2">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {c("indicatorTarget", {
                          value: format.number(item.target),
                          unit: item.unit,
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-sm text-muted-foreground">{c("noIndicators")}</p>
              )}
            </div>
          )}
          <div>
            <div className="mb-2 flex justify-between text-xs">
              <span>
                {c("target")}: {format.number(program.target_beneficiaries)}
              </span>
              <span>{summary.achievement ?? 0}%</span>
            </div>
            <Meter value={summary.achievement} color={style.color} label={c("achievement")} />
          </div>
        </Panel>
      </div>
      {photos.length > 0 && (
        <Panel>
          <PanelHeader title={c("documentation")} />
          <PhotoGrid photos={photos} />
        </Panel>
      )}
      <Panel>
        <PanelHeader title={c("reportHistory")} />
        {history.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    {c("month")}
                  </th>
                  <th
                    scope="col"
                    className={
                      fromSheet ? "py-2 pr-3 text-right font-medium" : "py-2 pr-3 font-medium"
                    }
                  >
                    {fromSheet ? c("newBeneficiaries") : c("status")}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    {c("cumulativeReach")}
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    {c("monthlyServices")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.map((report) => (
                  <tr key={report.report_id} className="border-b border-border last:border-0">
                    <th scope="row" className="py-2.5 pr-3 text-left font-semibold">
                      {format.month(report.report_month, "long")}
                    </th>
                    {fromSheet ? (
                      <td className="py-2.5 pr-3 text-right tabular-nums">
                        {format.number(report.reported_beneficiaries ?? 0)}
                      </td>
                    ) : (
                      <td className="py-2.5 pr-3">
                        <StatusPill status={report.status} />
                      </td>
                    )}
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      {report.cumulative_beneficiaries == null
                        ? "-"
                        : format.number(report.cumulative_beneficiaries)}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {report.services_delivered == null
                        ? "-"
                        : format.number(report.services_delivered)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">{c("noReports")}</p>
        )}
      </Panel>
    </div>
  );
}
