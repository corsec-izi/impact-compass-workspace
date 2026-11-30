import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/auth")({
  head: () => getRouteHead("/auth"),
  component: AuthPage,
});

function AuthPage() {
  return <WorkspaceRouteNotice titleKey="page.signIn" descriptionKey="notice.signInDescription" />;
}