import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Impact Analytics | ULZ Impact Dashboard" },
      { name: "description", content: "Explore verified implementation and beneficiary impact measures." },
      { property: "og:title", content: "Impact Analytics | ULZ Impact Dashboard" },
      { property: "og:description", content: "Explore verified implementation and beneficiary impact measures." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  return <WorkspaceRouteNotice title="Impact Analytics" description="Verified results and implementation trends across programs." />;
}