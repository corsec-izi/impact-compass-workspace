import type { ImpactData } from "@/lib/impact-types";
import { sumLatestReportedReach } from "@/lib/impact-metrics";

/** Reporting period: January up to and including `month` of `year`. */
export type Period = { year: number; month: number };

export type Program = ImpactData["programs"][number];
export type Report = ImpactData["reports"][number];
type DashboardData = Pick<ImpactData, "organizations" | "programs" | "pillars" | "reports"> &
  Partial<Pick<ImpactData, "source">>;

const AWAITING = new Set(["submitted", "under_review"]);
const FINISHED = new Set(["completed", "closed"]);
export const LOW_PROGRESS_LIMIT = 50;

export function availableYears(reports: Report[]) {
  const years = [...new Set(reports.map((report) => report.report_year))].sort((a, b) => b - a);
  return years.length ? years : [new Date().getFullYear()];
}

/** Latest month that has a report beyond draft, so the default period is never empty. */
export function latestReportedMonth(reports: Report[], year: number) {
  const months = reports
    .filter((report) => report.report_year === year && report.status !== "draft")
    .map((report) => report.report_month);
  return months.length ? Math.max(...months) : 12;
}

export function latestVerifiedMonth(reports: Report[], period: Period) {
  const months = reports
    .filter(
      (report) =>
        report.report_year === period.year &&
        report.report_month <= period.month &&
        report.status === "verified",
    )
    .map((report) => report.report_month);
  return months.length ? Math.max(...months) : null;
}

export function lastVerifiedAt(reports: Report[]) {
  return reports.reduce<string | null>((latest, report) => {
    if (report.status !== "verified" || !report.verified_at) return latest;
    return !latest || report.verified_at > latest ? report.verified_at : latest;
  }, null);
}

export function servicesToDate(reports: Report[], period: Period) {
  return reports.reduce(
    (total, report) =>
      report.status === "verified" &&
      report.report_year === period.year &&
      report.report_month <= period.month
        ? total + (report.services_delivered ?? 0)
        : total,
    0,
  );
}

/** Cumulative verified reach inside the selected year. */
export function reachToDate(reports: Report[], period: Period) {
  return sumLatestReportedReach(
    reports.filter((report) => report.report_year === period.year),
    period.year,
    period.month,
  );
}

export function monthlyTrend(reports: Report[], period: Period) {
  return Array.from({ length: period.month }, (_, index) => {
    const month = index + 1;
    return {
      month,
      reach: reachToDate(reports, { year: period.year, month }),
      services: servicesToDate(reports, { year: period.year, month }),
    };
  });
}

export function percentChange(current: number, previous: number) {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export function percentOf(actual: number, target: number) {
  return target > 0 ? Math.round((actual / target) * 100) : null;
}

export function programSummary(program: Program, reports: Report[], period: Period) {
  const own = reports.filter((report) => report.program_id === program.program_id);
  const reach = reachToDate(own, period);
  return {
    program,
    reach,
    services: servicesToDate(own, period),
    achievement: percentOf(reach, program.target_beneficiaries),
    progress: Math.round(Number(program.progress_percentage)),
  };
}

export type ProgramSummary = ReturnType<typeof programSummary>;

export function needsAttention(program: Program) {
  if (FINISHED.has(program.status) || program.status === "draft") return false;
  return (
    program.status === "under_review" ||
    program.status === "on_hold" ||
    Number(program.progress_percentage) < LOW_PROGRESS_LIMIT
  );
}

export function buildDashboard(data: DashboardData, period: Period) {
  const programs = data.programs.filter((program) => program.status !== "draft");
  const ids = new Set(programs.map((program) => program.program_id));
  const reports = data.reports.filter((report) => ids.has(report.program_id));
  const summaries = programs.map((program) => programSummary(program, reports, period));
  const organizationName = new Map(
    data.organizations.map((organization) => [organization.organization_id, organization.name]),
  );

  const verifiedMonth = latestVerifiedMonth(reports, period);
  const trend = monthlyTrend(reports, { year: period.year, month: verifiedMonth ?? period.month });
  const current = trend.at(-1);
  const previous = trend.at(-2);

  const totals = {
    reach: reachToDate(reports, period),
    services: servicesToDate(reports, period),
    programs: programs.length,
    active: programs.filter((program) => program.status === "active").length,
    underReview: programs.filter((program) => program.status === "under_review").length,
    completed: programs.filter((program) => FINISHED.has(program.status)).length,
    partners: new Set(programs.map((program) => program.partner_organization_id)).size,
    provinces: new Set(programs.map((program) => program.province)).size,
  };

  const pillars = data.pillars.map((pillar) => {
    const own = summaries.filter((summary) => summary.program.pillar_id === pillar.pillar_id);
    const reach = own.reduce((sum, summary) => sum + summary.reach, 0);
    const target = own.reduce((sum, summary) => sum + summary.program.target_beneficiaries, 0);
    return {
      id: pillar.pillar_id,
      label: pillar.label,
      programs: own.length,
      reach,
      target,
      achievement: percentOf(reach, target),
      services: own.reduce((sum, summary) => sum + summary.services, 0),
    };
  });

  const provinces = [...new Set(programs.map((program) => program.province))]
    .map((name) => {
      const own = summaries.filter((summary) => summary.program.province === name);
      return {
        name,
        programs: own,
        partners: new Set(own.map((summary) => summary.program.partner_organization_id)).size,
        reach: own.reduce((sum, summary) => sum + summary.reach, 0),
        services: own.reduce((sum, summary) => sum + summary.services, 0),
      };
    })
    .sort((a, b) => b.reach - a.reach || a.name.localeCompare(b.name));

  const periodReports = reports.filter(
    (report) => report.report_year === period.year && report.report_month <= period.month,
  );
  const awaiting = periodReports.filter((report) => AWAITING.has(report.status));
  const missing = programs.filter(
    (program) =>
      program.status === "active" &&
      !reports.some(
        (report) =>
          report.program_id === program.program_id &&
          report.report_year === period.year &&
          report.report_month === period.month &&
          report.status !== "draft",
      ),
  );

  // One highlight per pillar: the program with the widest verified reach.
  const spotlights = pillars.flatMap((pillar) => {
    const best = summaries
      .filter((summary) => summary.program.pillar_id === pillar.id && summary.reach > 0)
      .sort((a, b) => b.reach - a.reach)[0];
    return best
      ? [
          {
            ...best,
            pillarId: pillar.id,
            pillarLabel: pillar.label,
            partner: organizationName.get(best.program.partner_organization_id) ?? "",
          },
        ]
      : [];
  });

  return {
    totals,
    trend,
    verifiedMonth,
    updatedAt: lastVerifiedAt(reports),
    change: {
      reach: current && previous ? percentChange(current.reach, previous.reach) : null,
      services: current && previous ? percentChange(current.services, previous.services) : null,
    },
    pillars,
    provinces,
    summaries,
    attention: {
      // The spreadsheet has no separate progress figure, so only paused programs are flagged.
      programs: summaries.filter((summary) =>
        data.source === "sheet"
          ? summary.program.status === "on_hold"
          : needsAttention(summary.program),
      ),
      awaiting: awaiting.length,
      missing: missing.length,
    },
    spotlights,
  };
}

export type Dashboard = ReturnType<typeof buildDashboard>;

export function publishedArticles(articles: ReadonlyArray<MediaArticle>) {
  return articles
    .filter((article) => !article.duplicate_of && article.relevance_status !== "rejected")
    .sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""));
}

export type MediaArticle = {
  article_id: string;
  headline: string;
  publisher: string;
  excerpt: string;
  published_at: string | null;
  source_url: string;
  thumbnail_url: string | null;
  relevance_status: string;
  duplicate_of: string | null;
};

/** Only web links are rendered as clickable article sources. */
export function safeHttpUrl(url: string) {
  return /^https?:\/\//i.test(url) ? url : null;
}
