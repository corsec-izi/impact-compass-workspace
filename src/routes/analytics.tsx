import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/analytics")({
  head: () => getRouteHead("/analytics"),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  return <WorkspaceRouteNotice titleKey="page.analytics" descriptionKey="notice.analyticsDescription" />;
}