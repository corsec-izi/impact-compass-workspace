import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/partner")({
  head: () => ({
    meta: [
      { title: "Partner Workspace | ULZ Impact Dashboard" },
      { name: "description", content: "Manage program updates and monthly reporting for an assigned organization." },
      { property: "og:title", content: "Partner Workspace | ULZ Impact Dashboard" },
      { property: "og:description", content: "Manage program updates and monthly reporting for an assigned organization." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnerPage,
});

function PartnerPage() {
  return <WorkspaceRouteNotice title="Partner Workspace" description="Assigned programs, reusable report details, and monthly submissions." />;
}