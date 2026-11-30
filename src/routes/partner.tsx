import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/partner")({
  head: () => getRouteHead("/partner"),
  component: PartnerPage,
});

function PartnerPage() {
  return <WorkspaceRouteNotice titleKey="page.partner" descriptionKey="notice.partnerDescription" />;
}