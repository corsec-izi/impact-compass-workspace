import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Sprout,
  TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FileRouteTypes } from "@/routeTree.gen";

export type StaticRoute = Exclude<FileRouteTypes["to"], "/programs/$programId">;

type PillarStyle = { color: string; text: string; icon: LucideIcon };

const pillarStyles: Record<string, PillarStyle> = {
  education: {
    color: "var(--pillar-education)",
    text: "text-pillar-education",
    icon: GraduationCap,
  },
  healthcare: {
    color: "var(--pillar-healthcare)",
    text: "text-pillar-healthcare",
    icon: HeartPulse,
  },
  economic_empowerment: {
    color: "var(--pillar-economic)",
    text: "text-pillar-economic",
    icon: TrendingUp,
  },
  dawah: { color: "var(--pillar-dawah)", text: "text-pillar-dawah", icon: BookOpen },
  humanitarian: {
    color: "var(--pillar-humanitarian)",
    text: "text-pillar-humanitarian",
    icon: HandHeart,
  },
};

export function pillarStyle(pillarId: string): PillarStyle {
  return pillarStyles[pillarId] ?? { color: "var(--primary)", text: "text-primary", icon: Sprout };
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PanelHeader({
  title,
  icon: Icon,
  iconClassName,
  action,
}: {
  title: string;
  icon?: LucideIcon;
  iconClassName?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex min-w-0 items-center gap-2.5 text-lg font-bold">
        {Icon && (
          <Icon className={cn("h-5 w-5 shrink-0 text-primary", iconClassName)} aria-hidden="true" />
        )}
        <span>{title}</span>
      </h2>
      {action}
    </div>
  );
}

export function MoreLink({
  to,
  children,
  outlined,
}: {
  to: StaticRoute;
  children: ReactNode;
  outlined?: boolean;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-lg text-xs font-semibold text-primary hover:underline",
        outlined && "border border-border px-3 hover:bg-accent hover:no-underline",
      )}
    >
      {children}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}

export function Meter({
  value,
  color,
  label,
}: {
  value: number | null;
  color?: string;
  label: string;
}) {
  const bounded = Math.min(100, Math.max(0, value ?? 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={bounded}
      className="h-2 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${bounded}%`, backgroundColor: color ?? "var(--primary)" }}
      />
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border px-5 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold">{title}</p>
      {text && <p className="max-w-sm text-xs leading-5 text-muted-foreground">{text}</p>}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap rounded-full border border-border bg-card p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors",
            value === option.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

const statusTone: Record<string, string> = {
  verified: "bg-success/12 text-success-strong",
  completed: "bg-success/12 text-success-strong",
  active: "bg-info/12 text-info-strong",
  approved: "bg-info/12 text-info-strong",
  submitted: "bg-warning/18 text-warning-strong",
  under_review: "bg-warning/18 text-warning-strong",
  revision_required: "bg-warning/18 text-warning-strong",
  on_hold: "bg-danger/12 text-danger-strong",
  rejected: "bg-danger/12 text-danger-strong",
};

export function Pill({ tone, children }: { tone?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        (tone && statusTone[tone]) || "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}
