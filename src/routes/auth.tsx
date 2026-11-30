import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In | ULZ Impact Dashboard" },
      { name: "description", content: "Access the ULZ impact monitoring workspace." },
      { property: "og:title", content: "Sign In | ULZ Impact Dashboard" },
      { property: "og:description", content: "Access the ULZ impact monitoring workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  return <WorkspaceRouteNotice title="Sign in" description="Sign-in is not available in this preview yet." />;
}