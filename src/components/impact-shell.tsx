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
  label: string;
  icon: typeof LayoutDashboard;
};

export function useWorkspaceFilters() {
  const context = useContext(WorkspaceFilterContext);
  if (!context) throw new Error("Workspace filters must be used inside ImpactShell");
  return context;
}

const navGroups: Array<{ label: string; items: WorkspaceNavItem[] }> = [
  {
    label: "Management",
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard },
      { to: "/programs", label: "Program Portfolio", icon: FolderKanban },
      { to: "/monitoring", label: "Monthly Monitoring", icon: ClipboardCheck },
      { to: "/partners", label: "Partner Management", icon: UsersRound },
    ],
  },
  {
    label: "Insights",
    items: [
      { to: "/analytics", label: "Impact Analytics", icon: ChartNoAxesCombined },
      { to: "/geography", label: "Geographic Impact", icon: MapPinned },
      { to: "/media", label: "Media Coverage", icon: Newspaper },
    ],
  },
  {
    label: "Workspace",
    items: [
      { to: "/partner", label: "Partner Portal", icon: Building2 },
      { to: "/data-center", label: "Data Center", icon: Database },
    ],
  },
];

const statusOptions = [
  ["draft", "Draft"],
  ["submitted", "Submitted"],
  ["under_review", "Under review"],
  ["approved", "Approved"],
  ["active", "Active"],
  ["on_hold", "On hold"],
  ["completed", "Completed"],
  ["closed", "Closed"],
] as const;

const pageTitles: Record<string, string> = {
  "/": "Management Overview",
  "/programs": "Program Portfolio",
  "/monitoring": "Monthly Monitoring",
  "/partners": "Partner Management",
  "/analytics": "Impact Analytics",
  "/geography": "Geographic Impact",
  "/media": "ULZ Media Coverage",
  "/partner": "Partner Workspace",
  "/data-center": "Data Center",
  "/auth": "Sign in to ULZ Impact",
};

const months = [
  ["all", "All months"],
  ["1", "January"],
  ["2", "February"],
  ["3", "March"],
  ["4", "April"],
  ["5", "May"],
  ["6", "June"],
  ["7", "July"],
  ["8", "August"],
  ["9", "September"],
  ["10", "October"],
  ["11", "November"],
  ["12", "December"],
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
  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto pb-1 lg:justify-end">
      <Select value={filters.year} onValueChange={(value) => setFilter("year", value)}>
        <SelectTrigger aria-label="Reporting year" className="h-9 min-w-28 bg-background">
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent>
          {(years.length ? years : ["2026"]).map((year) => <SelectItem key={year} value={year}>{year}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.month} onValueChange={(value) => setFilter("month", value)}>
        <SelectTrigger aria-label="Reporting month" className="h-9 min-w-32 bg-background">
          <SelectValue placeholder="Month" />
        </SelectTrigger>
        <SelectContent>
          {months.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.pillar} onValueChange={(value) => setFilter("pillar", value)}>
        <SelectTrigger aria-label="Program pillar" className="h-9 min-w-36 bg-background">
          <SelectValue placeholder="All pillars" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All pillars</SelectItem>
          {pillars.map((pillar) => <SelectItem key={pillar.pillar_id} value={pillar.pillar_id}>{pillar.label}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.partner} onValueChange={(value) => setFilter("partner", value)}>
        <SelectTrigger aria-label="Partner organization" className="h-9 min-w-40 bg-background">
          <SelectValue placeholder="All partners" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All partners</SelectItem>
          {organizations.map((organization) => <SelectItem key={organization.organization_id} value={organization.organization_id}>{organization.name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.province} onValueChange={(value) => setFilter("province", value)}>
        <SelectTrigger aria-label="Province" className="h-9 min-w-36 bg-background">
          <SelectValue placeholder="All provinces" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All provinces</SelectItem>
          {provinces.map((province) => <SelectItem key={province} value={province}>{province}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
        <SelectTrigger aria-label="Program status" className="h-9 min-w-32 bg-background">
          <SelectValue placeholder="Any status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any status</SelectItem>
          {statusOptions.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

export function ImpactShell({ children }: { children: ReactNode }) {
  const { data, isDemo, isLiveLoading } = useImpactWorkspaceData();
  const { user, roles } = useAuth();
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
  const title = pageTitles[currentPath] ?? (currentPath.startsWith("/programs/") ? "Program Detail" : "ULZ Impact Dashboard");
  const setFilter: WorkspaceFilterContextValue["setFilter"] = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };
  const filterContext = useMemo(() => ({ filters, setFilter }), [filters]);
  const roleLabel = roles[0]?.label ?? "No role assigned";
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
          <Link to="/" className="flex items-center gap-3 rounded-md px-2 py-1" aria-label="ULZ Impact Dashboard overview">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold">ULZ IMPACT</span>
              <span className="block text-xs text-sidebar-foreground/70">Permata Bank Syariah</span>
            </span>
          </Link>
          <p className="px-2 pt-5 text-xs leading-5 text-sidebar-foreground/65">Every program. Every beneficiary. Every impact.</p>
          <nav className="mt-7 flex flex-1 flex-col gap-6" aria-label="Main navigation">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase text-sidebar-foreground/55">{group.label}</p>
                <div className="flex flex-col gap-1">
                  {group.items.map((item) => <NavLink key={item.to} {...item} currentPath={currentPath} />)}
                </div>
              </div>
            ))}
          </nav>
          <div className="mt-6 border-t border-sidebar-border pt-4">
            <div className="flex items-start gap-2 rounded-md bg-sidebar-accent/60 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold">Impact workspace</p>
                <p className="mt-1 text-[11px] leading-4 text-sidebar-foreground/65">Program delivery, verified reports, and reach.</p>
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
                  <p className="truncate text-xs text-muted-foreground">ULZ IMPACT DASHBOARD</p>
                  <h1 className="truncate text-lg font-semibold">{title}</h1>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium sm:inline-flex ${isDemo ? "border-warning/30 bg-warning/10 text-warning" : "border-success/30 bg-success/10 text-success"}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isDemo ? "bg-warning" : "bg-success"}`} />
                  {isLiveLoading ? "Loading records" : isDemo ? "Demo data" : "Live data"}
                </span>
                <Button variant="ghost" size="icon" aria-label="Notifications">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </Button>
                {user ? (
                  <div className="flex items-center gap-2">
                    <div className="hidden max-w-48 text-right sm:block">
                      <p className="truncate text-xs font-medium">{user.email ?? "Signed in"}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{roleLabel}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={signOut} aria-label="Sign out">
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">Sign out</span>
                    </Button>
                  </div>
                ) : (
                  <Button asChild size="sm">
                    <Link to="/auth"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Sign in</Link>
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
                  aria-label="Search programs, partners, and reports"
                  placeholder="Search impact records"
                  className="h-8 min-w-0 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                />
              </div>
              <div className="hidden max-w-64 items-center gap-2 lg:flex">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={filters.search}
                  onChange={(event) => setFilter("search", event.currentTarget.value)}
                  aria-label="Search programs, partners, and reports"
                  placeholder="Search programs or partners"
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
            <nav className="flex gap-1 overflow-x-auto border-t border-border/70 px-3 py-2 lg:hidden" aria-label="Mobile navigation">
              {navGroups.flatMap((group) => group.items).map((item) => {
                const active = item.to === "/" ? currentPath === "/" : currentPath === item.to || currentPath.startsWith(`${item.to}/`);
                return (
                  <Link key={item.to} to={item.to} className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
                    <item.icon className="h-3.5 w-3.5" aria-hidden="true" />{item.label}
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