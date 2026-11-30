import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/monitoring")({
  head: () => getRouteHead("/monitoring"),
  component: MonitoringPage,
});

function MonitoringPage() {
  return <WorkspaceRouteNotice titleKey="page.monitoring" descriptionKey="notice.monitoringDescription" />;
}