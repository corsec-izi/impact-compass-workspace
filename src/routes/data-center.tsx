import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/data-center")({
  head: () => ({
    meta: [
      { title: "Data Center | ULZ Impact Dashboard" },
      { name: "description", content: "Review program evidence and submitted impact data." },
      { property: "og:title", content: "Data Center | ULZ Impact Dashboard" },
      { property: "og:description", content: "Review program evidence and submitted impact data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DataCenterPage,
});

function DataCenterPage() {
  return <WorkspaceRouteNotice title="Data Center" description="Program evidence, supporting documents, and data validation." />;
}