import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel, PanelHeader } from "@/components/dashboard/primitives";
import { PillarPanel } from "@/components/dashboard/pillar-panel";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { translatePillarName } from "@/components/language-provider";
import { useDashboard } from "@/hooks/use-dashboard";
import { useCopy } from "@/lib/ui-copy";

export function AnalyticsPage() {
  const { data, dashboard } = useDashboard();
  const { c, format, locale } = useCopy();
  const rows = dashboard.pillars.map((pillar) => ({
    name: translatePillarName(pillar.label, locale),
    target: pillar.target,
    reach: pillar.reach,
  }));

  return (
    <div className="space-y-4">
      <Panel>
        <PanelHeader title={c("trendTitle")} />
        <TrendChart data={dashboard.verifiedMonth ? dashboard.trend : []} />
        {data.source !== "sheet" && (
          <p className="mt-3 text-[11px] text-muted-foreground">{c("trendHelp")}</p>
        )}
      </Panel>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader title={c("targetVsReach")} />
          <div className="h-80 w-full" role="img" aria-label={c("targetVsReach")}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={rows}
                layout="vertical"
                margin={{ top: 0, right: 12, bottom: 0, left: 0 }}
              >
                <CartesianGrid horizontal={false} stroke="var(--border)" />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  tickFormatter={(value: number) => format.number(value)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={112}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "var(--foreground)" }}
                />
                <Tooltip formatter={(value, name) => [format.number(Number(value)), name]} />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span className="text-foreground">{value}</span>}
                />
                <Bar
                  dataKey="target"
                  name={c("target")}
                  fill="var(--map-empty)"
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="reach"
                  name={c("reach")}
                  fill="var(--chart-1)"
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <PillarPanel dashboard={dashboard} />
      </div>
      <p className="text-xs leading-5 text-muted-foreground">{c("overlapNote")}</p>
    </div>
  );
}
