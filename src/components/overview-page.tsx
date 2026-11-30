import { AttentionPanel } from "@/components/dashboard/attention";
import { KpiRow } from "@/components/dashboard/kpi-row";
import { MapPanel } from "@/components/dashboard/map-panel";
import { MediaPanel } from "@/components/dashboard/media";
import { PillarPanel } from "@/components/dashboard/pillar-panel";
import { SpotlightPanel } from "@/components/dashboard/spotlight-panel";
import { useDashboard } from "@/hooks/use-dashboard";
import { publishedArticles } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";

export function OverviewPage() {
  const { data, dashboard } = useDashboard();
  const { c } = useCopy();

  return (
    <div className="space-y-4">
      <KpiRow dashboard={dashboard} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <PillarPanel dashboard={dashboard} />
        <MapPanel dashboard={dashboard} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <SpotlightPanel dashboard={dashboard} />
        <AttentionPanel dashboard={dashboard} />
        <MediaPanel
          articles={publishedArticles(data.mediaArticles).filter(
            (article) => article.relevance_status === "verified",
          )}
        />
      </div>
      <p className="text-xs leading-5 text-muted-foreground">{c("overlapNote")}</p>
    </div>
  );
}
