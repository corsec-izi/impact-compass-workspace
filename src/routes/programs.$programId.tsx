import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/programs/$programId")({
  head: () => ({
    meta: [
      { title: "Program Detail | ULZ Impact Dashboard" },
      { name: "description", content: "Review implementation progress, indicators, and monthly results for a program." },
      { property: "og:title", content: "Program Detail | ULZ Impact Dashboard" },
      { property: "og:description", content: "Review implementation progress, indicators, and monthly results for a program." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgramDetailPage,
});

function ProgramDetailPage() {
  return <WorkspaceRouteNotice title="Program Detail" description="Program objectives, indicator progress, monthly reports, and supporting evidence." />;
}