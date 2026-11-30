import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Panel, PanelHeader } from "@/components/dashboard/primitives";
import { ProvinceMap } from "@/components/dashboard/province-map";
import { useDashboard } from "@/hooks/use-dashboard";
import { useCopy } from "@/lib/ui-copy";
import { cn } from "@/lib/utils";

export function GeographyPage() {
  const { dashboard } = useDashboard();
  const { c, format } = useCopy();
  const [selected, setSelected] = useState<string | null>(null);
  const shown = dashboard.provinces.filter((province) => !selected || province.name === selected);

  return (
    <div className="space-y-4">
      <Panel>
        <PanelHeader
          title={c("provinceMapTitle")}
          action={
            selected && (
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="min-h-9 rounded-lg border border-border px-3 text-xs font-semibold text-primary hover:bg-accent"
              >
                {c("allProvinces")}
              </button>
            )
          }
        />
        <div className="mx-auto max-w-5xl">
          <ProvinceMap
            provinces={dashboard.provinces.map((item) => item.name)}
            selected={selected}
            onSelect={setSelected}
          />
        </div>
      </Panel>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((province) => (
          <li key={province.name} className="min-w-0">
            <Panel className={cn("h-full", selected === province.name && "border-primary")}>
              <h2 className="text-base font-bold">
                <button
                  type="button"
                  onClick={() => setSelected(selected === province.name ? null : province.name)}
                  aria-pressed={selected === province.name}
                  className="text-left hover:text-primary"
                >
                  {province.name}
                </button>
              </h2>
              <dl className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { label: c("beneficiaries"), value: province.reach },
                  { label: c("servicesShort"), value: province.services },
                  { label: c("partners"), value: province.partners },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col-reverse justify-end rounded-xl bg-muted p-2.5"
                  >
                    <dt className="text-[11px] leading-4 text-muted-foreground">{stat.label}</dt>
                    <dd className="text-lg font-bold tabular-nums">{format.number(stat.value)}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-3 divide-y divide-border border-t border-border">
                {province.programs.map((item) => (
                  <li key={item.program.program_id}>
                    <Link
                      to="/programs/$programId"
                      params={{ programId: item.program.program_id }}
                      className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-medium hover:text-primary"
                    >
                      <span>
                        {item.program.name}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {item.program.city}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </li>
        ))}
      </ul>
    </div>
  );
}
