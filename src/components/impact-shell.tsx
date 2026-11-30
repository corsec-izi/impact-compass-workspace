import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import type { FileRouteTypes } from "@/routeTree.gen";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardCheck,
  Database,
  FolderKanban,
  Globe2,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPinned,
  Newspaper,
  Search,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/components/auth-context";
import { useImpactWorkspaceData } from "@/hooks/use-impact-data";
import { LanguageSwitcher, translatePillarName, translateRoleName, useLanguage } from "@/components/language-provider";
import type { MessageKey } from "@/components/language-provider";
import { supabase } from "@/integrations/supabase/client";

export type WorkspaceFilters = {
  year: string;
  month: string;
  pillar: string;
  partner: string;
  province: string;
  status: string;
  search: string;
};

type WorkspaceFilterContextValue = {
  filters: WorkspaceFilters;
  setFilter: <K extends keyof WorkspaceFilters>(key: K, value: WorkspaceFilters[K]) => void;
};

const WorkspaceFilterContext = createContext<WorkspaceFilterContextValue | null>(null);

type WorkspaceRoutePath = FileRouteTypes["to"];
type WorkspaceNavItem = {
  to: WorkspaceRoutePath;
  labelKey: MessageKey;
  icon: typeof LayoutDashboard;
};

export function useWorkspaceFilters() {
  const context = useContext(WorkspaceFilterContext);
  if (!context) throw new Error("Workspace filters must be used inside ImpactShell");
  return context;
}

const navGroups: Array<{ labelKey: MessageKey; items: WorkspaceNavItem[] }> = [
  {
    labelKey: "nav.management",
    items: [
      { to: "/", labelKey: "nav.overview", icon: LayoutDashboard },
      { to: "/programs", labelKey: "nav.programs", icon: FolderKanban },
      { to: "/monitoring", labelKey: "nav.monitoring", icon: ClipboardCheck },
      { to: "/partners", labelKey: "nav.partners", icon: UsersRound },
    ],
  },
  {
    labelKey: "nav.insights",
    items: [
      { to: "/analytics", labelKey: "nav.analytics", icon: ChartNoAxesCombined },
      { to: "/geography", labelKey: "nav.geography", icon: MapPinned },
      { to: "/media", labelKey: "nav.media", icon: Newspaper },
    ],
  },
  {
    labelKey: "nav.workspace",
    items: [
      { to: "/partner", labelKey: "nav.partner", icon: Building2 },
      { to: "/data-center", labelKey: "nav.dataCenter", icon: Database },
    ],
  },
];

const statusOptions = [
  ["draft", "status.draft"],
  ["submitted", "status.submitted"],
  ["under_review", "status.underReview"],
  ["approved", "status.approved"],
  ["active", "status.active"],
  ["on_hold", "status.onHold"],
  ["completed", "status.completed"],
  ["closed", "status.closed"],
] as const;

const pageTitles: Record<string, MessageKey> = {
  "/": "page.overview",
  "/programs": "page.programs",
  "/monitoring": "page.monitoring",
  "/partners": "page.partners",
  "/analytics": "page.analytics",
  "/geography": "page.geography",
  "/media": "page.media",
  "/partner": "page.partner",
  "/data-center": "page.dataCenter",
  "/auth": "page.signIn",
};

const months = [
  ["all", "month.all"],
  ["1", "month.january"],
  ["2", "month.february"],
  ["3", "month.march"],
  ["4", "month.april"],
  ["5", "month.may"],
  ["6", "month.june"],
  ["7", "month.july"],
  ["8", "month.august"],
  ["9", "month.september"],
  ["10", "month.october"],
  ["11", "month.november"],
  ["12", "month.december"],
] as const;

function NavLink({ to, label, icon: Icon, currentPath }: {
  to: WorkspaceRoutePath;
  label: string;
  icon: typeof LayoutDashboard;
  currentPath: string;
}) {
  const active = to === "/" ? currentPath === "/" : currentPath === to || currentPath.startsWith(`${to}/`);
  return (
    <Link
      to={to}
      className={`group flex min-h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors ${
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />}
    </Link>
  );
}

function GlobalFilters({ filters, setFilter, organizations, pillars, programs }: {
  filters: WorkspaceFilters;
  setFilter: WorkspaceFilterContextValue["setFilter"];
  organizations: Array<{ organization_id: string; name: string }>;
  pillars: Array<{ pillar_id: string; label: string }>;
  programs: Array<{ province: string }>;
}) {
  const years = [...new Set(programs.map((program) => program.province ? "2026" : "2026"))];
  const provinces = [...new Set(programs.map((program) => program.province))].sort();
  const { locale, t } = useLanguage();
  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto pb-1 lg:justify-end">
      <Select value={filters.year} onValueChange={(value) => setFilter("year", value)}>
        <SelectTrigger aria-label={t("filter.reportingYear")} className="h-9 min-w-28 bg-background">
          <SelectValue placeholder={t("filter.year")} />
        </SelectTrigger>
        <SelectContent>
          {(years.length ? years : ["2026"]).map((year) => <SelectItem key={year} value={year}>{year}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.month} onValueChange={(value) => setFilter("month", value)}>
        <SelectTrigger aria-label={t("filter.reportingMonth")} className="h-9 min-w-32 bg-background">
          <SelectValue placeholder={t("filter.month")} />
        </SelectTrigger>
        <SelectContent>
          {months.map(([value, key]) => <SelectItem key={value} value={value}>{t(key)}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.pillar} onValueChange={(value) => setFilter("pillar", value)}>
        <SelectTrigger aria-label={t("filter.pillar")} className="h-9 min-w-36 bg-background">
          <SelectValue placeholder={t("filter.allPillars")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("filter.allPillars")}</SelectItem>
          {pillars.map((pillar) => <SelectItem key={pillar.pillar_id} value={pillar.pillar_id}>{translatePillarName(pillar.label, locale)}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.partner} onValueChange={(value) => setFilter("partner", value)}>
        <SelectTrigger aria-label={t("filter.partner")} className="h-9 min-w-40 bg-background">
          <SelectValue placeholder={t("filter.allPartners")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("filter.allPartners")}</SelectItem>
          {organizations.map((organization) => <SelectItem key={organization.organization_id} value={organization.organization_id}>{organization.name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.province} onValueChange={(value) => setFilter("province", value)}>
        <SelectTrigger aria-label={t("filter.province")} className="h-9 min-w-36 bg-background">
          <SelectValue placeholder={t("filter.allProvinces")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("filter.allProvinces")}</SelectItem>
          {provinces.map((province) => <SelectItem key={province} value={province}>{province}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
        <SelectTrigger aria-label={t("filter.programStatus")} className="h-9 min-w-32 bg-background">
          <SelectValue placeholder={t("filter.anyStatus")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("filter.anyStatus")}</SelectItem>
          {statusOptions.map(([value, key]) => <SelectItem key={value} value={value}>{t(key)}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

export function ImpactShell({ children }: { children: ReactNode }) {
  const { data, isDemo, isLiveLoading } = useImpactWorkspaceData();
  const { user, roles } = useAuth();
  const { locale, t } = useLanguage();
  const [filters, setFilters] = useState<WorkspaceFilters>({
    year: "2026",
    month: "all",
    pillar: "all",
    partner: "all",
    province: "all",
    status: "all",
    search: "",
  });
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const currentPath = useRouterState({ select: (router) => router.location.pathname });
  const titleKey = pageTitles[currentPath] ?? (currentPath.startsWith("/programs/") ? "page.programDetail" : "page.overview");
  const title = t(titleKey);
  const setFilter: WorkspaceFilterContextValue["setFilter"] = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };
  const filterContext = useMemo(() => ({ filters, setFilter }), [filters]);
  const primaryRole = roles[0];
  const roleLabel = primaryRole
    ? translateRoleName(primaryRole.roleKey, primaryRole.label, locale)
    : t("shell.noRole");
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  return (
    <WorkspaceFilterContext.Provider value={filterContext}>
      <div className="min-h-screen bg-background text-foreground lg:flex">
        <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-sidebar px-4 py-5 text-sidebar-foreground lg:flex">
          <Link to="/" className="flex items-center gap-3 rounded-md px-2 py-1" aria-label={t("shell.dashboardName")}>
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold">ULZ IMPACT</span>
              <span className="block text-xs text-sidebar-foreground/70">Permata Bank Syariah</span>
            </span>
          </Link>
          <p className="px-2 pt-5 text-xs leading-5 text-sidebar-foreground/65">{t("shell.tagline")}</p>
          <nav className="mt-7 flex flex-1 flex-col gap-6" aria-label={t("shell.mainNavigation")}>
            {navGroups.map((group) => (
              <div key={group.labelKey}>
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase text-sidebar-foreground/55">{t(group.labelKey)}</p>
                <div className="flex flex-col gap-1">
                  {group.items.map((item) => (
                    <NavLink key={item.to} to={item.to} label={t(item.labelKey)} icon={item.icon} currentPath={currentPath} />
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="mt-6 border-t border-sidebar-border pt-4">
            <div className="flex items-start gap-2 rounded-md bg-sidebar-accent/60 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold">{t("shell.workspaceTitle")}</p>
                <p className="mt-1 text-[11px] leading-4 text-sidebar-foreground/65">{t("shell.workspaceDescription")}</p>
              </div>
            </div>
            <p className="mt-4 px-2 text-[11px] text-sidebar-foreground/50">ULZ Permata Bank Syariah · 2026</p>
          </div>
        </aside>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90">
            <div className="flex min-h-16 items-center justify-between gap-4 px-4 md:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground lg:hidden">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs text-muted-foreground">{t("shell.dashboardName")}</p>
                  <h1 className="truncate text-lg font-semibold">{title}</h1>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium sm:inline-flex ${isDemo ? "border-warning/30 bg-warning/10 text-warning" : "border-success/30 bg-success/10 text-success"}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isDemo ? "bg-warning" : "bg-success"}`} />
                  {isLiveLoading ? t("shell.loading") : isDemo ? t("shell.demo") : t("shell.live")}
                </span>
                <LanguageSwitcher />
                <Button variant="ghost" size="icon" aria-label={t("shell.notifications")}>
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </Button>
                {user ? (
                  <div className="flex items-center gap-2">
                    <div className="hidden max-w-48 text-right sm:block">
                      <p className="truncate text-xs font-medium">{user.email ?? t("shell.signedIn")}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{roleLabel}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={signOut} aria-label={t("shell.signOut")}>
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">{t("shell.signOut")}</span>
                    </Button>
                  </div>
                ) : (
                  <Button asChild size="sm">
                    <Link to="/auth"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t("shell.signIn")}</Link>
                  </Button>
                )}
              </div>
            </div>
            <div className="border-t border-border/70 px-4 py-2 md:px-7">
              <div className="mb-2 flex items-center gap-2 lg:hidden">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={filters.search}
                  onChange={(event) => setFilter("search", event.currentTarget.value)}
                  aria-label={t("shell.searchLabel")}
                  placeholder={t("shell.searchMobile")}
                  className="h-8 min-w-0 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                />
              </div>
              <div className="hidden max-w-64 items-center gap-2 lg:flex">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={filters.search}
                  onChange={(event) => setFilter("search", event.currentTarget.value)}
                  aria-label={t("shell.searchLabel")}
                  placeholder={t("shell.searchDesktop")}
                  className="h-8 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                />
              </div>
              <GlobalFilters
                filters={filters}
                setFilter={setFilter}
                organizations={data.organizations}
                pillars={data.pillars}
                programs={data.programs}
              />
            </div>
            <nav className="flex gap-1 overflow-x-auto border-t border-border/70 px-3 py-2 lg:hidden" aria-label={t("shell.mainNavigation")}>
              {navGroups.flatMap((group) => group.items).map((item) => {
                const active = item.to === "/" ? currentPath === "/" : currentPath === item.to || currentPath.startsWith(`${item.to}/`);
                return (
                  <Link key={item.to} to={item.to} className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
                    <item.icon className="h-3.5 w-3.5" aria-hidden="true" />{t(item.labelKey)}
                  </Link>
                );
              })}
            </nav>
          </header>
          <main className="w-full flex-1 px-4 py-5 md:px-7 md:py-7">
            <div className="mx-auto w-full max-w-[1600px]">{children}</div>
          </main>
        </div>
      </div>
    </WorkspaceFilterContext.Provider>
  );
}