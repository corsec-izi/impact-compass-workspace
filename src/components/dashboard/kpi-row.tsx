import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  LayoutGrid,
  MapPin,
  Users,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { StaticRoute } from "@/components/dashboard/primitives";
import type { Dashboard } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";
import { cn } from "@/lib/utils";

function Sparkline({ values, label }: { values: number[]; label: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const points = values
    .map(
      (value, index) =>
        `${(index / (values.length - 1)) * 80},${26 - ((value - min) / range) * 22}`,
    )
    .join(" ");
  return (
    <svg
      viewBox="0 0 80 28"
      className="h-7 w-20 shrink-0 text-success"
      role="img"
      aria-label={label}
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Kpi = {
  label: string;
  value: number;
  icon: LucideIcon;
  to: StaticRoute;
  tint: string;
  note: string;
  change?: number | null;
  trend?: number[];
};

export function KpiRow({ dashboard }: { dashboard: Dashboard }) {
  const { c, format, locale } = useCopy();
  const { totals, change, trend, verifiedMonth } = dashboard;
  const previousMonth = verifiedMonth && verifiedMonth > 1 ? format.month(verifiedMonth - 1) : null;
  const comparison = previousMonth ? c("versusPrevious", { month: previousMonth }) : "";

  const items: Kpi[] = [
    {
      label: c("beneficiaries"),
      value: totals.reach,
      icon: UsersRound,
      to: "/analytics",
      tint: "text-success-strong bg-success/12",
      note: comparison,
      change: change.reach,
      trend: verifiedMonth ? trend.map((point) => point.reach) : [],
    },
    {
      label: c("services"),
      value: totals.services,
      icon: Layers,
      to: "/analytics",
      tint: "text-info-strong bg-info/12",
      note: comparison,
      change: change.services,
      trend: verifiedMonth ? trend.map((point) => point.services) : [],
    },
    {
      label: c("runningPrograms"),
      value: totals.active,
      icon: LayoutGrid,
      to: "/programs",
      tint: "text-success-strong bg-success/12",
      note: totals.underReview
        ? c("plusUnderReview", { count: totals.underReview })
        : c("ofPrograms", { count: totals.programs }),
    },
    {
      label: c("completedPrograms"),
      value: totals.completed,
      icon: CheckCircle2,
      to: "/programs",
      tint: "text-success-strong bg-success/12",
      note: c("ofPrograms", { count: totals.programs }),
    },
    {
      label: c("partners"),
      value: totals.partners,
      icon: Users,
      to: "/partners",
      tint: "text-success-strong bg-success/12",
      note: c("withPrograms"),
    },
    {
      label: c("provincesReached"),
      value: totals.provinces,
      icon: MapPin,
      to: "/geography",
      tint: "text-success-strong bg-success/12",
      note: c("locationsOfPrograms"),
    },
  ];

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 min-[86rem]:grid-cols-6">
      {items.map((item) => (
        <li key={item.label} className="min-w-0">
          <Link
            to={item.to}
            className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:border-primary/30"
          >
            <span className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11",
                  item.tint,
                )}
              >
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-2xl font-bold leading-tight tabular-nums">
                  {format.number(item.value)}
                </span>
                <span className="block text-xs leading-4 text-muted-foreground">{item.label}</span>
              </span>
            </span>
            <span className="flex min-h-9 items-end justify-between gap-2">
              <span className="min-w-0 text-[11px] leading-4 text-muted-foreground">
                {item.change != null && (
                  <span
                    className={cn(
                      "mb-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold",
                      item.change >= 0
                        ? "bg-success/12 text-success-strong"
                        : "bg-danger/12 text-danger-strong",
                    )}
                  >
                    {item.change >= 0 ? (
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                    )}
                    {item.change.toLocaleString(locale === "id" ? "id-ID" : "en-GB", {
                      maximumFractionDigits: 1,
                      signDisplay: "exceptZero",
                    })}
                    %
                  </span>
                )}
                <span className="block">{item.note}</span>
              </span>
              {item.trend && (
                <Sparkline values={item.trend} label={c("trendLabel", { label: item.label })} />
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
