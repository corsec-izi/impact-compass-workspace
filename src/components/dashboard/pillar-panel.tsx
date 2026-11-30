import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Meter, Panel, SegmentedControl, pillarStyle } from "@/components/dashboard/primitives";
import { translatePillarName } from "@/components/language-provider";
import type { Dashboard } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";

type Measure = "reach" | "services";

export function PillarPanel({ dashboard }: { dashboard: Dashboard }) {
  const { c, format, locale } = useCopy();
  const [measure, setMeasure] = useState<Measure>("reach");
  const total = dashboard.totals[measure];
  const measureLabel = measure === "reach" ? c("beneficiaries") : c("servicesShort");
  const slices = dashboard.pillars.map((pillar) => ({
    id: pillar.id,
    name: translatePillarName(pillar.label, locale),
    value: pillar[measure],
    percent:
      measure === "reach"
        ? pillar.achievement
        : total > 0
          ? Math.round((pillar.services / total) * 100)
          : null,
  }));
  const help = measure === "reach" ? c("pillarHelpReach") : c("pillarHelpServices");

  return (
    <Panel className="@container">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{c("pillarTitle")}</h2>
        <SegmentedControl<Measure>
          label={c("metricToggle")}
          value={measure}
          onChange={setMeasure}
          options={[
            { value: "reach", label: c("beneficiaries") },
            { value: "services", label: c("servicesShort") },
          ]}
        />
      </div>
      <div className="flex flex-col items-center gap-5 @lg:flex-row">
        <div className="relative h-48 w-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="value"
                nameKey="name"
                innerRadius="66%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="var(--card)"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {slices.map((slice) => (
                  <Cell key={slice.id} fill={pillarStyle(slice.id).color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [format.number(Number(value)), name]}
                wrapperStyle={{ zIndex: 10 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold tabular-nums">{format.number(total)}</span>
            <span className="max-w-24 text-xs leading-4 text-muted-foreground">{measureLabel}</span>
          </div>
        </div>
        <ul className="w-full min-w-0 flex-1 divide-y divide-border">
          {slices.map((slice) => {
            const style = pillarStyle(slice.id);
            const Icon = style.icon;
            return (
              <li key={slice.id}>
                <Link
                  to="/programs"
                  search={{ pillar: slice.id }}
                  className="grid grid-cols-[24px_minmax(0,1fr)_auto_44px] items-center gap-x-3 gap-y-1.5 rounded-md py-2.5 hover:bg-muted/60 @2xl:grid-cols-[24px_minmax(0,1fr)_64px_minmax(80px,1fr)_44px]"
                >
                  <Icon className={`h-5 w-5 ${style.text}`} aria-hidden="true" />
                  <span className="text-sm font-semibold leading-5">{slice.name}</span>
                  <span className="text-right text-sm font-bold tabular-nums">
                    {format.number(slice.value)}
                  </span>
                  <span className="order-last col-span-3 col-start-2 @2xl:order-none @2xl:col-span-1 @2xl:col-start-auto">
                    <Meter value={slice.percent} color={style.color} label={slice.name} />
                  </span>
                  <span className="text-right text-sm tabular-nums">
                    {slice.percent === null ? "-" : `${slice.percent}%`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-4 text-muted-foreground">
        <Info className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {help}
      </p>
    </Panel>
  );
}
