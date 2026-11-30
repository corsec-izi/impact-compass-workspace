import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/partners")({
  head: () => getRouteHead("/partners"),
  component: PartnersPage,
});

function PartnersPage() {
  return <WorkspaceRouteNotice titleKey="page.partners" descriptionKey="notice.partnersDescription" />;
}