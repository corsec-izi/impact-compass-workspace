import { useMemo } from "react";
import { useWorkspaceState } from "@/components/workspace-state";
import { useImpactWorkspaceData } from "@/hooks/use-impact-data";
import { availableYears, buildDashboard, latestReportedMonth } from "@/lib/dashboard-model";

export function useDashboard() {
  const { data, isDemo, isLiveLoading } = useImpactWorkspaceData();
  const selected = useWorkspaceState();
  const years = availableYears(data.reports);
  const year = selected.year ?? years[0] ?? 2026;
  const month = selected.month ?? latestReportedMonth(data.reports, year);
  const period = useMemo(() => ({ year, month }), [year, month]);
  const dashboard = useMemo(() => buildDashboard(data, period), [data, period]);
  return {
    data,
    isDemo,
    isLiveLoading,
    years,
    period,
    dashboard,
    setYear: selected.setYear,
    setMonth: selected.setMonth,
  };
}
