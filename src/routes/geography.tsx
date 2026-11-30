import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/geography")({
  head: () => getRouteHead("/geography"),
  component: GeographyPage,
});

function GeographyPage() {
  return <WorkspaceRouteNotice titleKey="page.geography" descriptionKey="notice.geographyDescription" />;
}