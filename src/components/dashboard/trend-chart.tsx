import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCopy } from "@/lib/ui-copy";

export function TrendChart({
  data,
}: {
  data: Array<{ month: number; reach: number; services: number }>;
}) {
  const { c, format } = useCopy();
  if (!data.some((point) => point.reach > 0 || point.services > 0)) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{c("noTrend")}</p>;
  }
  const rows = data.map((point) => ({ ...point, label: format.month(point.month) }));
  // Services are dashed and drawn last, so both lines stay visible when the values are equal.
  const series = [
    { key: "reach", name: c("cumulativeReach"), color: "var(--chart-1)", dash: "0", fill: 0.14 },
    {
      key: "services",
      name: c("cumulativeServices"),
      color: "var(--chart-3)",
      dash: "6 4",
      fill: 0.05,
    },
  ];
  return (
    <div className="h-72 w-full" role="img" aria-label={c("trendTitle")}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            width={56}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            tickFormatter={(value: number) => format.number(value)}
          />
          <Tooltip formatter={(value, name) => [format.number(Number(value)), name]} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map((item) => (
            <Area
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.name}
              stroke={item.color}
              fill={item.color}
              fillOpacity={item.fill}
              strokeDasharray={item.dash}
              strokeWidth={2}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
