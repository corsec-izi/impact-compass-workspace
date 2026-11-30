import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Meter, pillarStyle } from "@/components/dashboard/primitives";
import { StatusPill } from "@/components/dashboard/status-pill";
import { translatePillarName } from "@/components/language-provider";
import type { ProgramSummary } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";

export function ProgramCard({
  summary,
  pillarLabel,
  partner,
}: {
  summary: ProgramSummary;
  pillarLabel: string;
  partner: string;
}) {
  const { c, format, locale } = useCopy();
  const { program } = summary;
  const style = pillarStyle(program.pillar_id);
  const Icon = style.icon;
  return (
    <Link
      to="/programs/$programId"
      params={{ programId: program.program_id }}
      className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:border-primary/30"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`flex min-w-0 items-center gap-2 text-xs font-semibold ${style.text}`}>
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{translatePillarName(pillarLabel, locale)}</span>
        </span>
        <StatusPill status={program.status} />
      </div>
      <h3 className="mt-3 text-base font-bold leading-snug">{program.name}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{partner}</p>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {program.city}, {program.province}
      </p>
      <div className="mt-auto pt-4">
        <div className="mb-2 flex items-end justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            <span className="block text-xl font-bold tabular-nums text-foreground">
              {format.number(summary.reach)}
            </span>
            {c("reach")}
          </p>
          <p className="text-right text-xs text-muted-foreground">
            <span className="block text-sm font-bold tabular-nums text-foreground">
              {summary.achievement === null ? "-" : `${summary.achievement}%`}
            </span>
            {c("target")} {format.number(program.target_beneficiaries)}
          </p>
        </div>
        <Meter
          value={summary.achievement}
          color={style.color}
          label={`${c("achievement")}: ${program.name}`}
        />
      </div>
    </Link>
  );
}
