import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/media")({
  head: () => getRouteHead("/media"),
  component: MediaPage,
});

function MediaPage() {
  return <WorkspaceRouteNotice titleKey="page.media" descriptionKey="notice.mediaDescription" />;
}