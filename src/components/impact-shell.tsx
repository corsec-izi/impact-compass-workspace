import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import type { FileRouteTypes } from "@/routeTree.gen";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ClipboardCheck,
  Database,
  FolderOpen,
  House,
  Leaf,
  LayoutGrid,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Newspaper,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { AttentionRow, useAttentionItems } from "@/components/dashboard/attention";
import { LanguageSwitcher, translateRoleName, useLanguage } from "@/components/language-provider";
import type { MessageKey } from "@/components/language-provider";
import { SidebarArt } from "@/components/sidebar-art";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useDashboard } from "@/hooks/use-dashboard";
import { supabase } from "@/integrations/supabase/client";
import { useCopy } from "@/lib/ui-copy";
import { cn } from "@/lib/utils";

type WorkspaceRoutePath = FileRouteTypes["to"];

const navItems: Array<{ to: WorkspaceRoutePath; labelKey: MessageKey; icon: typeof House }> = [
  { to: "/", labelKey: "nav.overview", icon: House },
  { to: "/programs", labelKey: "nav.programs", icon: LayoutGrid },
  { to: "/monitoring", labelKey: "nav.monitoring", icon: ClipboardCheck },
  { to: "/partners", labelKey: "nav.partners", icon: UsersRound },
  { to: "/analytics", labelKey: "nav.analytics", icon: ChartNoAxesColumn },
  { to: "/geography", labelKey: "nav.geography", icon: MapPin },
  { to: "/media", labelKey: "nav.media", icon: Newspaper },
  { to: "/documentation", labelKey: "nav.documentation", icon: FolderOpen },
];

function Brand() {
  const { t } = useLanguage();
  return (
    <Link to="/" className="flex items-center gap-3" aria-label={t("shell.dashboardName")}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        <Leaf className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-bold leading-tight">ULZ Impact</span>
        <span className="block text-xs text-muted-foreground">Permata Bank Syariah</span>
      </span>
    </Link>
  );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLanguage();
  const currentPath = useRouterState({ select: (router) => router.location.pathname });
  return (
    <nav aria-label={t("shell.mainNavigation")} className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active =
          item.to === "/"
            ? currentPath === "/"
            : currentPath === item.to || currentPath.startsWith(`${item.to}/`);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-sidebar-foreground hover:bg-sidebar-accent",
            )}
          >
            <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            {t(item.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}

function PeriodPicker() {
  const { data, period, years, setYear, setMonth } = useDashboard();
  const { c, format } = useCopy();
  const lastMonth = Math.max(
    period.month,
    ...data.reports
      .filter((report) => report.report_year === period.year && report.status !== "draft")
      .map((report) => report.report_month),
  );
  return (
    <div className="flex items-center gap-2" role="group" aria-label={c("period")}>
      {years.length > 1 && (
        <Select value={String(period.year)} onValueChange={(value) => setYear(Number(value))}>
          <SelectTrigger aria-label={c("year")} className="h-10 w-24 rounded-xl bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((year) => (
              <SelectItem key={year} value={String(year)}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Select value={String(period.month)} onValueChange={(value) => setMonth(Number(value))}>
        <SelectTrigger
          aria-label={c("untilMonth")}
          className="h-10 w-auto min-w-44 gap-2 rounded-xl bg-card"
        >
          <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: lastMonth }, (_, index) => index + 1).map((month) => (
            <SelectItem key={month} value={String(month)}>
              {format.period(month, period.year)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Notifications() {
  const { dashboard } = useDashboard();
  const { c } = useCopy();
  const items = useAttentionItems(dashboard);
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card hover:bg-muted"
        aria-label={`${c("notifications")} (${items.length})`}
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {items.length > 0 && (
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-attention ring-2 ring-card" />
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[70vh] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl p-3"
      >
        <p className="mb-2 px-1 text-sm font-bold">{c("notifications")}</p>
        <div className="space-y-2">
          {items.map((item) => (
            <AttentionRow key={item.key} item={item} onNavigate={() => setOpen(false)} />
          ))}
          {!items.length && (
            <p className="px-1 py-4 text-sm text-muted-foreground">{c("noNotifications")}</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function AccountMenu() {
  const { user, roles } = useAuth();
  const { locale, t } = useLanguage();
  const { c } = useCopy();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const role = roles[0];
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };
  const row = "flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-sm hover:bg-muted";
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="flex items-center gap-1.5 rounded-full"
        aria-label={c("accountMenu")}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          ULZ
        </span>
        <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 rounded-2xl p-3">
        {user && (
          <div className="mb-2 border-b border-border px-2 pb-2">
            <p className="truncate text-sm font-semibold">{user.email ?? t("shell.signedIn")}</p>
            <p className="text-xs text-muted-foreground">
              {role ? translateRoleName(role.roleKey, role.label, locale) : t("shell.noRole")}
            </p>
          </div>
        )}
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <span className="text-sm">{t("language.label")}</span>
          <LanguageSwitcher />
        </div>
        <Link to="/partner" className={row} onClick={() => setOpen(false)}>
          <Building2 className="h-4 w-4" aria-hidden="true" />
          {t("nav.partner")}
        </Link>
        <Link to="/data-center" className={row} onClick={() => setOpen(false)}>
          <Database className="h-4 w-4" aria-hidden="true" />
          {t("nav.dataCenter")}
        </Link>
        {user ? (
          <button type="button" className={row} onClick={signOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t("shell.signOut")}
          </button>
        ) : (
          <Link to="/auth" className={row} onClick={() => setOpen(false)}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {t("shell.signIn")}
          </Link>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function ImpactShell({ children }: { children: ReactNode }) {
  const { data, isDemo, isLiveLoading, dashboard, period } = useDashboard();
  const { t } = useLanguage();
  const { c, format } = useCopy();
  const currentPath = useRouterState({ select: (router) => router.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const isOverview = currentPath === "/";
  const titleKey: MessageKey = currentPath.startsWith("/programs/")
    ? "page.programDetail"
    : ((
        {
          "/programs": "page.programs",
          "/monitoring": "page.monitoring",
          "/partners": "page.partners",
          "/analytics": "page.analytics",
          "/geography": "page.geography",
          "/media": "page.media",
          "/documentation": "page.documentation",
        } as Record<string, MessageKey>
      )[currentPath] ?? "page.overview");

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
      >
        {c("skipToContent")}
      </a>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="px-5 pb-6 pt-5">
          <Brand />
        </div>
        <div className="px-3">
          <Navigation />
        </div>
        <div className="mt-auto pt-6 [@media(max-height:720px)]:hidden">
          <SidebarArt />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card lg:hidden"
                aria-label={c("openMenu")}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 overflow-y-auto bg-sidebar p-4">
                <SheetTitle className="sr-only">{t("shell.mainNavigation")}</SheetTitle>
                <SheetDescription className="sr-only">{t("shell.dashboardName")}</SheetDescription>
                <div className="mb-5">
                  <Brand />
                </div>
                <Navigation onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{c("eyebrow")}</p>
              <h1 className="text-xl font-bold leading-tight md:text-2xl">
                {isOverview ? c("headline") : t(titleKey)}
              </h1>
              <p className="text-xs text-muted-foreground">{c("subtitle")}</p>
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end">
            <PeriodPicker />
            <p className="order-last flex w-full items-center gap-2 text-xs text-muted-foreground sm:order-none sm:w-auto">
              <span
                className={cn(
                  "h-2 w-2 shrink-0 rounded-full",
                  dashboard.updatedAt ? "bg-success" : "bg-muted-foreground/40",
                )}
                aria-hidden="true"
              />
              {data.source === "sheet" && dashboard.verifiedMonth
                ? c("dataUntil", {
                    period: `${format.month(dashboard.verifiedMonth, "long")} ${period.year}`,
                  })
                : dashboard.updatedAt
                  ? c("updated", { date: format.date(dashboard.updatedAt) })
                  : c("noVerified")}
            </p>
            <div className="flex items-center gap-2.5">
              <Notifications />
              <AccountMenu />
            </div>
          </div>
        </header>
        <main id="content" className="w-full flex-1 px-4 pb-8 md:px-6">
          <div className="mx-auto w-full max-w-[1600px]">
            {(isDemo || isLiveLoading) && (
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-warning/18 px-3 py-1.5 text-xs font-semibold text-warning-strong">
                {isLiveLoading ? t("shell.loading") : c("demoNote")}
              </p>
            )}
            {data.issues.length > 0 && (
              <details className="mb-3 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning-strong">
                <summary className="cursor-pointer font-semibold">
                  {c("sheetIssues", { count: data.issues.length })}
                </summary>
                <p className="mt-2 text-foreground">{c("sheetIssuesHelp")}</p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-foreground">
                  {data.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </details>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
