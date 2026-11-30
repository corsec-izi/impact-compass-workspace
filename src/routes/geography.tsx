import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/geography")({
  head: () => ({
    meta: [
      { title: "Geographic Impact | ULZ Impact Dashboard" },
      { name: "description", content: "View ULZ program reach by province and location." },
      { property: "og:title", content: "Geographic Impact | ULZ Impact Dashboard" },
      { property: "og:description", content: "View ULZ program reach by province and location." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GeographyPage,
});

function GeographyPage() {
  return <WorkspaceRouteNotice title="Geographic Impact" description="Program reach and implementation across partner locations." />;
}