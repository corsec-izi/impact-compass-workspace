import { useState } from "react";
import { Layers, LayoutGrid, MapPin, UsersRound } from "lucide-react";
import { MoreLink, Panel } from "@/components/dashboard/primitives";
import { ProvinceMap } from "@/components/dashboard/province-map";
import type { Dashboard } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";
import { cn } from "@/lib/utils";

export function MapPanel({ dashboard }: { dashboard: Dashboard }) {
  const { c, format } = useCopy();
  const [selected, setSelected] = useState<string | null>(null);
  const province = dashboard.provinces.find((item) => item.name === selected);
  const stats = [
    province
      ? { icon: MapPin, label: c("partners"), value: province.partners }
      : { icon: MapPin, label: c("provinces"), value: dashboard.totals.provinces },
    {
      icon: LayoutGrid,
      label: c("programs"),
      value: province ? province.programs.length : dashboard.totals.programs,
    },
    {
      icon: UsersRound,
      label: c("beneficiaries"),
      value: province ? province.reach : dashboard.totals.reach,
    },
    {
      icon: Layers,
      label: c("servicesShort"),
      value: province ? province.services : dashboard.totals.services,
    },
  ];

  return (
    <Panel className="@container">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{c("provinceMapTitle")}</h2>
        <MoreLink to="/geography" outlined>
          {c("mapDetail")}
        </MoreLink>
      </div>
      <div className="flex flex-col gap-4 @lg:flex-row @lg:items-center">
        <div className="min-w-0 flex-1">
          <ProvinceMap
            provinces={dashboard.provinces.map((item) => item.name)}
            selected={selected}
            onSelect={setSelected}
          />
        </div>
        <div
          className="rounded-xl border border-border p-3 @lg:w-40 @lg:shrink-0"
          aria-live="polite"
        >
          <p className="mb-2 text-xs font-bold text-primary">
            {province?.name ?? c("allProvinces")}
          </p>
          <dl className="grid grid-cols-2 gap-3 @lg:grid-cols-1">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-center gap-2.5">
                <stat.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="flex min-w-0 flex-col-reverse">
                  <dt className="text-[11px] leading-4 text-muted-foreground">{stat.label}</dt>
                  <dd className="text-base font-bold leading-tight tabular-nums">
                    {format.number(stat.value)}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[null, ...dashboard.provinces.map((item) => item.name)].map((name) => (
          <button
            key={name ?? "all"}
            type="button"
            aria-pressed={selected === name}
            onClick={() => setSelected(name)}
            className={cn(
              "min-h-8 rounded-full border px-3 text-xs font-medium",
              selected === name
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:bg-muted",
            )}
          >
            {name ?? c("allProvinces")}
          </button>
        ))}
      </div>
    </Panel>
  );
}
