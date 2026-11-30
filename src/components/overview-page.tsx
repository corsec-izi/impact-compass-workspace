import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  Globe2,
  MapPin,
  Plus,
  Upload,
  UsersRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/components/auth-context";
import { useImpactWorkspaceData } from "@/hooks/use-impact-data";
import { useWorkspaceFilters } from "@/components/impact-shell";
import { translatePillarName, translateRoleName, useLanguage } from "@/components/language-provider";
import type { MessageKey, Translator } from "@/components/language-provider";
import {
  getLatestVerifiedByProgram,
  sumLatestReportedReach,
  sumVerifiedServices,
} from "@/lib/impact-metrics";

const statusMessageKeys: Record<string, MessageKey> = {
  draft: "status.draft",
  submitted: "status.submitted",
  under_review: "status.underReview",
  approved: "status.approved",
  active: "status.active",
  on_hold: "status.onHold",
  completed: "status.completed",
  closed: "status.closed",
  verified: "status.verified",
  rejected: "status.rejected",
  revision_required: "status.revisionRequired",
};

function statusLabel(status: string, t: Translator) {
  const key = statusMessageKeys[status];
  if (key) return t(key);
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusStyle(status: string) {
  if (status === "verified" || status === "completed") return "border-success/25 bg-success/10 text-success";
  if (status === "under_review" || status === "submitted" || status === "revision_required") return "border-warning/25 bg-warning/10 text-warning";
  if (status === "rejected" || status === "on_hold") return "border-danger/25 bg-danger/10 text-danger";
  return "border-border bg-muted text-muted-foreground";
}

function MetricCard({ label, value, note, icon: Icon, trend }: {
  label: string;
  value: string;
  note: string;
  icon: typeof UsersRound;
  trend?: "up" | "down";
}) {
  return (
    <Card className="rounded-md border-border bg-card shadow-[var(--shadow-soft)]">
      <CardContent className="p-4 md:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{value}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/8 text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          {trend === "up" && <ArrowUpRight className="h-3.5 w-3.5 text-success" aria-hidden="true" />}
          {trend === "down" && <ArrowDownRight className="h-3.5 w-3.5 text-warning" aria-hidden="true" />}
          <span>{note}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function ProgramProgress({ value }: { value: number }) {
  const bounded = Math.min(100, Math.max(0, value));
  return <Progress value={bounded} className="h-1.5 bg-muted" />;
}

export function OverviewPage() {
  const { data, isDemo } = useImpactWorkspaceData();
  const { locale, t } = useLanguage();
  const { filters } = useWorkspaceFilters();
  const { user, roles, hasRole } = useAuth();
  const numberFormat = new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US");
  const primaryRole = roles[0];
  const roleLabel = primaryRole
    ? translateRoleName(primaryRole.roleKey, primaryRole.label, locale)
    : t("shell.noRole");
  const monthLabels = locale === "id"
    ? ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthFullLabels = locale === "id"
    ? ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
    : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const year = Number(filters.year) || 2026;
  const month = filters.month === "all" ? 12 : Number(filters.month);
  const organizationById = useMemo(
    () => new Map(data.organizations.map((organization) => [organization.organization_id, organization])),
    [data.organizations],
  );
  const programs = data.programs.filter((program) => {
    const organization = organizationById.get(program.partner_organization_id);
    const search = filters.search.trim().toLowerCase();
    return (
      (filters.pillar === "all" || program.pillar_id === filters.pillar) &&
      (filters.partner === "all" || program.partner_organization_id === filters.partner) &&
      (filters.province === "all" || program.province === filters.province) &&
      (filters.status === "all" || program.status === filters.status) &&
      (!search || `${program.name} ${program.program_code} ${organization?.name ?? ""}`.toLowerCase().includes(search))
    );
  });
  const programIds = new Set(programs.map((program) => program.program_id));
  const reports = data.reports.filter((report) => programIds.has(report.program_id));
  const latestReports = getLatestVerifiedByProgram(reports, year, month);
  const reach = sumLatestReportedReach(reports, year, month);
  const services = sumVerifiedServices(reports, year, filters.month === "all" ? undefined : month);
  const activePrograms = programs.filter((program) => program.status === "active");
  const completedPrograms = programs.filter((program) => program.status === "completed");
  const activePartners = new Set(activePrograms.map((program) => program.partner_organization_id)).size;
  const provincesReached = new Set(programs.filter((program) => program.status !== "draft").map((program) => program.province)).size;
  const reportsToReview = reports.filter((report) => report.status === "submitted" || report.status === "under_review");
  const missingReports = activePrograms.filter((program) => !reports.some((report) => report.program_id === program.program_id && report.report_year === year && report.report_month === month));

  const monthTrend = useMemo(() => {
    return monthLabels.map((label, index) => {
      const monthNumber = index + 1;
      const periodReports = reports.filter((report) => report.report_year === year && report.report_month === monthNumber && report.status === "verified");
      return {
        month: label,
        reportedReach: periodReports.reduce((sum, report) => sum + (report.reported_beneficiaries ?? 0), 0),
        services: periodReports.reduce((sum, report) => sum + (report.services_delivered ?? 0), 0),
      };
    });
  }, [reports, year, locale]);

  const pillarCards = data.pillars.map((pillar) => {
    const pillarPrograms = programs.filter((program) => program.pillar_id === pillar.pillar_id);
    const ids = new Set(pillarPrograms.map((program) => program.program_id));
    const pillarReports = reports.filter((report) => ids.has(report.program_id));
    const latest = getLatestVerifiedByProgram(pillarReports, year, month);
    const medianProgress = pillarPrograms.length
      ? [...pillarPrograms.map((program) => Number(program.progress_percentage))].sort((a, b) => a - b)[Math.floor(pillarPrograms.length / 2)] ?? 0
      : 0;
    return {
      pillar,
      programs: pillarPrograms.length,
      reach: sumLatestReportedReach(pillarReports, year, month),
      services: sumVerifiedServices(pillarReports, year, filters.month === "all" ? undefined : month),
      progress: medianProgress,
      latestCount: latest.length,
    };
  });

  const partnerRanks = data.organizations
    .map((organization) => {
      const partnerPrograms = programs.filter((program) => program.partner_organization_id === organization.organization_id);
      const ids = new Set(partnerPrograms.map((program) => program.program_id));
      const partnerReports = reports.filter((report) => ids.has(report.program_id));
      const latest = getLatestVerifiedByProgram(partnerReports, year, month);
      const partnerReach = latest.reduce((sum, report) => sum + (report.cumulative_beneficiaries ?? report.reported_beneficiaries ?? 0), 0);
      const monthsExpected = partnerPrograms.filter((program) => program.status === "active").length;
      const monthsSubmitted = partnerReports.filter((report) => report.report_year === year && report.status !== "draft").length;
      return {
        organization,
        programCount: partnerPrograms.length,
        reach: partnerReach,
        compliance: monthsExpected ? Math.min(100, Math.round((monthsSubmitted / monthsExpected) * 100)) : 0,
      };
    })
    .filter((partner) => partner.programCount > 0)
    .sort((a, b) => b.reach - a.reach)
    .slice(0, 5);

  const quickActions: Array<{ to: "/programs" | "/partners" | "/monitoring" | "/data-center"; label: string; icon: typeof Plus; detail: string }> = [
    { to: "/programs", label: t("overview.addProgram"), icon: Plus, detail: t("overview.addProgramDescription") },
    { to: "/partners", label: t("overview.addPartner"), icon: Building2, detail: t("overview.addPartnerDescription") },
    { to: "/monitoring", label: t("overview.reviewQueue"), icon: ClipboardCheck, detail: t("overview.reviewQueueDescription", { count: reportsToReview.length }) },
    { to: "/data-center", label: t("overview.uploadEvidence"), icon: Upload, detail: t("overview.uploadEvidenceDescription") },
    { to: "/data-center", label: t("overview.importExcel"), icon: FilePlus2, detail: t("overview.importExcelDescription") },
  ];
  const canManage = hasRole("ulz_super_admin") || hasRole("ulz_manager") || hasRole("program_officer");

  return (
    <div className="space-y-7">
      {isDemo && (
        <div className="flex flex-col gap-2 rounded-md border border-warning/30 bg-warning/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-foreground">{t("overview.demoBanner")}</p>
          <Link to="/auth" className="inline-flex items-center gap-1 text-xs font-semibold text-primary">{t("overview.signInAssigned")} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
        </div>
      )}

      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase text-success">{t("overview.brand")}</p>
          <h2 className="mt-1 text-3xl font-semibold">{t("overview.headline")}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{t("overview.description")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline"><Link to="/programs">{t("overview.viewPortfolio")} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
          <Button asChild><Link to="/monitoring"><ClipboardCheck className="h-4 w-4" aria-hidden="true" /> {t("overview.reviewReports")}</Link></Button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label={t("overview.summaryAria")}>
        <MetricCard label={t("overview.reportedReach")} value={numberFormat.format(reach)} note={t("overview.latestVerifiedNote")} icon={UsersRound} trend="up" />
        <MetricCard label={t("overview.servicesDelivered")} value={numberFormat.format(services)} note={filters.month === "all" ? t("overview.verifiedInYear", { year }) : t("overview.verifiedInMonth", { month: monthFullLabels[month - 1] ?? monthFullLabels[0] ?? "", year })} icon={Activity} trend="up" />
        <MetricCard label={t("overview.activePrograms")} value={numberFormat.format(activePrograms.length)} note={t("overview.currentlyImplementing")} icon={ClipboardCheck} />
        <MetricCard label={t("overview.completedPrograms")} value={numberFormat.format(completedPrograms.length)} note={t("overview.markedComplete")} icon={CheckCircle2} />
        <MetricCard label={t("overview.activePartners")} value={numberFormat.format(activePartners)} note={t("overview.organizationsWithActivePrograms")} icon={Building2} />
        <MetricCard label={t("overview.provincesReached")} value={numberFormat.format(provincesReached)} note={t("overview.approvedActiveCompleted")} icon={MapPin} />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.9fr)]">
        <Card className="rounded-md border-border shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-lg">{t("overview.monthlyActivity")}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{t("overview.monthlyActivityDescription", { year })}</p>
            </div>
            <Badge variant="outline" className="shrink-0">{t("overview.verifiedReports")}</Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthTrend} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                  <defs>
                    <linearGradient id="reachFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <Tooltip formatter={(value, name) => [numberFormat.format(Number(value)), name]} />
                  <Area type="monotone" dataKey="reportedReach" name={t("overview.reportedMonthlyAdditions")} stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#reachFill)" />
                  <Area type="monotone" dataKey="services" name={t("overview.verifiedServiceInteractions")} stroke="var(--chart-2)" strokeWidth={2.5} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-chart-1" />{t("overview.reportedBeneficiaryAdditions")}</span>
              <span className="inline-flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-chart-2" />{t("overview.verifiedServicesLegend")}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-md border-border shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-lg">{t("overview.reportingAttention")}</CardTitle>
              <Badge variant="outline" className="border-warning/30 bg-warning/10 text-warning">{t("overview.items", { count: reportsToReview.length + missingReports.length })}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{t("overview.followUpItems")}</p>
          </CardHeader>
          <CardContent className="space-y-3 pt-3">
            <Link to="/monitoring" className="flex items-start gap-3 rounded-md border border-border p-3 transition-colors hover:bg-muted/50">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-warning/10 text-warning"><ClipboardCheck className="h-4 w-4" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{t("overview.reportsAwaitingReview")}</span><span className="mt-1 block text-xs text-muted-foreground">{t("overview.reportsSubmittedForVerification", { count: reportsToReview.length })}</span></span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
            <Link to="/monitoring" className="flex items-start gap-3 rounded-md border border-border p-3 transition-colors hover:bg-muted/50">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-info/10 text-info"><Activity className="h-4 w-4" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{t("overview.reportingPeriodNotStarted")}</span><span className="mt-1 block text-xs text-muted-foreground">{t("overview.programsWithoutReport", { count: missingReports.length })}</span></span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
            {programs.filter((program) => program.status === "under_review").slice(0, 2).map((program) => (
              <Link key={program.program_id} to="/programs/$programId" params={{ programId: program.program_id }} className="flex items-start gap-3 rounded-md border border-border p-3 transition-colors hover:bg-muted/50">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-danger/10 text-danger"><ArrowDownRight className="h-4 w-4" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{program.name}</span><span className="mt-1 block text-xs text-muted-foreground">{t("overview.programNeedsDecision")}</span></span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            ))}
            <Button asChild variant="ghost" className="w-full justify-between px-2">
              <Link to="/monitoring">{t("overview.openMonitoringQueue")} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-4">
          <div><h3 className="text-xl font-semibold">{t("overview.impactByPillar")}</h3><p className="mt-1 text-xs text-muted-foreground">{t("overview.pillarDescription")}</p></div>
          <Button asChild variant="ghost" size="sm"><Link to="/analytics">{t("overview.openAnalytics")} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-5">
          {pillarCards.map(({ pillar, programs: count, reach: pillarReach, services: pillarServices, progress }) => (
            <Card key={pillar.pillar_id} className="rounded-md border-border shadow-[var(--shadow-soft)]">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="truncate text-sm font-semibold">{translatePillarName(pillar.label, locale)}</p><p className="mt-1 text-xs text-muted-foreground">{t("overview.programsCount", { count })}</p></div>
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full bg-${pillar.color_token}`} />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-3">
                  <div><p className="text-[11px] text-muted-foreground">{t("overview.reportedReach")}</p><p className="mt-1 text-base font-semibold tabular-nums">{numberFormat.format(pillarReach)}</p></div>
                  <div><p className="text-[11px] text-muted-foreground">{t("overview.services")}</p><p className="mt-1 text-base font-semibold tabular-nums">{numberFormat.format(pillarServices)}</p></div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 text-xs"><span className="text-muted-foreground">{t("overview.medianProgress")}</span><span className="font-semibold tabular-nums">{Math.round(progress)}%</span></div>
                <div className="mt-2"><ProgramProgress value={progress} /></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
        <Card className="rounded-md border-border shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div><CardTitle className="text-lg">{t("overview.partnerSnapshot")}</CardTitle><p className="mt-1 text-xs text-muted-foreground">{t("overview.partnerSnapshotDescription")}</p></div>
            <Button asChild variant="outline" size="sm"><Link to="/partners">{t("overview.directory")} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></Button>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="divide-y divide-border">
              {partnerRanks.map((partner, index) => (
                <div key={partner.organization.organization_id} className="grid grid-cols-[32px_minmax(0,1fr)_92px_100px] items-center gap-3 py-3">
                  <span className="text-xs font-semibold text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{partner.organization.name}</span><span className="mt-0.5 block text-xs text-muted-foreground">{t("overview.programsCount", { count: partner.programCount })} · {partner.organization.province}</span></span>
                  <span className="text-right"><span className="block text-sm font-semibold tabular-nums">{numberFormat.format(partner.reach)}</span><span className="text-[11px] text-muted-foreground">{t("overview.reportedReach")}</span></span>
                  <span className="text-right"><span className="block text-sm font-semibold tabular-nums">{partner.compliance}%</span><span className="text-[11px] text-muted-foreground">{t("overview.reportStatus")}</span></span>
                </div>
              ))}
              {partnerRanks.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{t("overview.noPartnerMatches")}</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-md border-border shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2"><CardTitle className="text-lg">{t("overview.quickActions")}</CardTitle><p className="mt-1 text-xs text-muted-foreground">{t("overview.quickActionsDescription")}</p></CardHeader>
          <CardContent className="space-y-1 pt-2">
            {quickActions.map(({ to, label, icon: Icon, detail }) => (
              <Link key={label} to={to} className="flex items-center gap-3 rounded-md px-2 py-3 transition-colors hover:bg-muted/70">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{label}</span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{detail}</span></span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            ))}
            {!canManage && user && <p className="pt-2 text-xs text-muted-foreground">{t("overview.accountNeedsRole", { role: roleLabel })}</p>}
            <Link to="/geography" className="mt-2 flex items-center gap-3 rounded-md border border-border p-3 text-sm transition-colors hover:bg-muted/50"><Globe2 className="h-4 w-4 text-info" aria-hidden="true" /> {t("overview.coverageFromLocations")} <ArrowRight className="ml-auto h-4 w-4" aria-hidden="true" /></Link>
          </CardContent>
        </Card>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-4">
          <div><h3 className="text-xl font-semibold">{t("overview.programPerformance")}</h3><p className="mt-1 text-xs text-muted-foreground">{t("overview.latestProgressByProgram")}</p></div>
          <Button asChild variant="ghost" size="sm"><Link to="/programs">{t("overview.allPrograms")} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
        </div>
        <Card className="rounded-md border-border shadow-[var(--shadow-soft)]">
          <CardContent className="grid grid-cols-1 gap-0 divide-y divide-border p-0 md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-4 md:p-5">
              <div className="mb-4 flex items-center justify-between gap-3"><p className="text-sm font-semibold">{t("overview.programsNeedingAttention")}</p><Badge variant="outline" className={statusStyle("under_review")}>{programs.filter((program) => program.status === "under_review" || program.status === "on_hold").length}</Badge></div>
              <div className="space-y-4">
                {programs.filter((program) => program.status === "under_review" || program.status === "on_hold").slice(0, 3).map((program) => (
                  <Link key={program.program_id} to="/programs/$programId" params={{ programId: program.program_id }} className="block rounded-md p-1 transition-colors hover:bg-muted/50">
                    <div className="mb-2 flex items-center justify-between gap-3"><span className="truncate text-sm font-medium">{program.name}</span><Badge variant="outline" className={statusStyle(program.status)}>{statusLabel(program.status, t)}</Badge></div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground"><span>{program.program_code}</span><span>{Number(program.progress_percentage)}% {t("overview.progress")}</span></div>
                    <div className="mt-2"><ProgramProgress value={Number(program.progress_percentage)} /></div>
                  </Link>
                ))}
                {programs.every((program) => program.status !== "under_review" && program.status !== "on_hold") && <p className="py-5 text-sm text-muted-foreground">{t("overview.noProgramsFlagged")}</p>}
              </div>
            </div>
            <div className="p-4 md:p-5">
              <div className="mb-4 flex items-center justify-between gap-3"><p className="text-sm font-semibold">{t("overview.targetAndReportedReach")}</p><span className="text-xs text-muted-foreground">{t("overview.latestCumulativeValues")}</span></div>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.pillars.map((pillar) => {
                    const pillarPrograms = programs.filter((program) => program.pillar_id === pillar.pillar_id);
                    const ids = new Set(pillarPrograms.map((program) => program.program_id));
                    const pillarReports = reports.filter((report) => ids.has(report.program_id));
                    const latest = getLatestVerifiedByProgram(pillarReports, year, month);
                    return {
                      pillar: (() => {
                        const label = translatePillarName(pillar.label, locale);
                        return label.length > 10 ? label.slice(0, 9) + "…" : label;
                      })(),
                      target: pillarPrograms.reduce((sum, program) => sum + program.target_beneficiaries, 0),
                      actual: latest.reduce((sum, report) => sum + (report.cumulative_beneficiaries ?? 0), 0),
                    };
                  })} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                    <CartesianGrid stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="pillar" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                    <Tooltip formatter={(value, name) => [numberFormat.format(Number(value)), name]} />
                    <Bar dataKey="target" name={t("overview.target")} fill="var(--chart-4)" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="actual" name={t("overview.latestVerifiedReported")} fill="var(--chart-2)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {isDemo && <p className="text-xs leading-5 text-muted-foreground">{t("overview.overlapNote")}</p>}
    </div>
  );
}