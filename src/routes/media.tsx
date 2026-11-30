import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/media")({
  head: () => ({
    meta: [
      { title: "Media Coverage | ULZ Impact Dashboard" },
      { name: "description", content: "Review verified external coverage of ULZ impact programs." },
      { property: "og:title", content: "Media Coverage | ULZ Impact Dashboard" },
      { property: "og:description", content: "Review verified external coverage of ULZ impact programs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MediaPage,
});

function MediaPage() {
  return <WorkspaceRouteNotice title="Media Coverage" description="External news coverage, relevance review, and verification." />;
}