import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkle,
  Target,
  UsersRound,
} from "lucide-react";
import { Panel, PanelHeader, pillarStyle } from "@/components/dashboard/primitives";
import { translatePillarName } from "@/components/language-provider";
import type { Dashboard } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";

export function SpotlightPanel({ dashboard }: { dashboard: Dashboard }) {
  const { c, format, locale } = useCopy();
  const [index, setIndex] = useState(0);
  const count = dashboard.spotlights.length;
  const item = count ? dashboard.spotlights[index % count] : undefined;
  const move = (step: number) => setIndex((current) => (current + step + count) % count);
  const style = item ? pillarStyle(item.pillarId) : null;
  const Icon = style?.icon;
  const arrow =
    "flex h-9 w-9 items-center justify-center rounded-full border border-border text-primary hover:bg-accent";

  return (
    <Panel className="flex flex-col">
      <PanelHeader
        title={c("spotlight")}
        icon={Sparkle}
        action={
          count > 1 && (
            <div className="flex gap-1.5">
              <button
                type="button"
                className={arrow}
                onClick={() => move(-1)}
                aria-label={c("previousSpotlight")}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={arrow}
                onClick={() => move(1)}
                aria-label={c("nextSpotlight")}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )
        }
      />
      {item && style && Icon ? (
        <article
          className="relative flex min-h-64 flex-1 flex-col justify-end overflow-hidden rounded-xl p-4 text-white"
          style={{
            background: `linear-gradient(150deg, color-mix(in oklab, ${style.color} 72%, black), color-mix(in oklab, var(--primary) 88%, black))`,
          }}
          aria-live="polite"
        >
          <Icon
            className="absolute -right-5 -top-3 h-44 w-44 text-white/12"
            strokeWidth={1.2}
            aria-hidden="true"
          />
          <div className="relative">
            <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-primary">
              {translatePillarName(item.pillarLabel, locale)}
            </span>
            <h3 className="mt-3 text-xl font-bold leading-snug">{item.program.name}</h3>
            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-white/90">
              {item.program.description}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-white/90">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {item.program.city}, {item.program.province}
            </p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
              <dl className="flex flex-wrap gap-2">
                {[
                  { icon: UsersRound, value: format.number(item.reach), label: c("beneficiaries") },
                  {
                    icon: Target,
                    value: item.achievement === null ? "-" : `${item.achievement}%`,
                    label: c("achievement"),
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-foreground"
                  >
                    <stat.icon className="h-4 w-4 text-primary" aria-hidden="true" />
                    <div className="flex flex-col-reverse">
                      <dt className="text-[10px] leading-3 text-muted-foreground">{stat.label}</dt>
                      <dd className="text-base font-bold leading-tight tabular-nums">
                        {stat.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
              <Link
                to="/programs/$programId"
                params={{ programId: item.program.program_id }}
                aria-label={`${c("openProgram")}: ${item.program.name}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-primary transition hover:scale-105"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">{c("spotlightEmpty")}</p>
      )}
    </Panel>
  );
}
