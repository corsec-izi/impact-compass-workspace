import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/data-center")({
  head: () => getRouteHead("/data-center"),
  component: DataCenterPage,
});

function DataCenterPage() {
  return <WorkspaceRouteNotice titleKey="page.dataCenter" descriptionKey="notice.dataCenterDescription" />;
}