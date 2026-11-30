export type ImpactReport = {
  program_id: string;
  report_year: number;
  report_month: number;
  status: string;
  reported_beneficiaries: number | null;
  cumulative_beneficiaries: number | null;
  services_delivered: number | null;
};

export type AnonymizedService = {
  anonymized_identity_key: string;
  quantity: number;
};

export function isVerified(report: ImpactReport) {
  return report.status === "verified";
}

export function getLatestVerifiedByProgram(
  reports: ImpactReport[],
  year: number,
  month: number,
) {
  const latest = new Map<string, ImpactReport>();
  for (const report of reports) {
    if (!isVerified(report) || report.report_year > year || (report.report_year === year && report.report_month > month)) {
      continue;
    }
    const current = latest.get(report.program_id);
    if (
      !current ||
      report.report_year > current.report_year ||
      (report.report_year === current.report_year && report.report_month > current.report_month)
    ) {
      latest.set(report.program_id, report);
    }
  }
  return [...latest.values()];
}

export function sumLatestReportedReach(reports: ImpactReport[], year: number, month: number) {
  return getLatestVerifiedByProgram(reports, year, month).reduce(
    (total, report) => total + (report.cumulative_beneficiaries ?? report.reported_beneficiaries ?? 0),
    0,
  );
}

export function sumVerifiedServices(reports: ImpactReport[], year: number, month?: number) {
  return reports.reduce((total, report) => {
    const inPeriod = report.report_year === year && (month === undefined || report.report_month === month);
    return total + (inPeriod && isVerified(report) ? (report.services_delivered ?? 0) : 0);
  }, 0);
}

export function summarizeAnonymizedServices(services: AnonymizedService[]) {
  const uniqueKeys = new Set(services.map((service) => service.anonymized_identity_key));
  const totalServices = services.reduce((total, service) => total + service.quantity, 0);
  return { reportedPeople: uniqueKeys.size, totalServices };
}

export function calculateAchievement(actual: number | null, target: number | null) {
  if (actual === null || target === null || target <= 0) return null;
  return (actual / target) * 100;
}

export function requiresDecisionReason(status: string, reason: string) {
  return (status === "revision_required" || status === "rejected") && reason.trim().length === 0;
}