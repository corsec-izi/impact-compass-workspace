import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/programs/$programId")({
  head: () => getRouteHead("/programs/$programId"),
  component: ProgramDetailPage,
});

function ProgramDetailPage() {
  return <WorkspaceRouteNotice titleKey="page.programDetail" descriptionKey="notice.programDetailDescription" />;
}