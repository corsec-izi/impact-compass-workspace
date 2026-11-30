import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/monitoring")({
  head: () => ({
    meta: [
      { title: "Monthly Monitoring | ULZ Impact Dashboard" },
      { name: "description", content: "Review partner monthly reports and verify impact results." },
      { property: "og:title", content: "Monthly Monitoring | ULZ Impact Dashboard" },
      { property: "og:description", content: "Review partner monthly reports and verify impact results." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MonitoringPage,
});

function MonitoringPage() {
  return <WorkspaceRouteNotice title="Monthly Monitoring" description="Partner-submitted activity reports awaiting review and verification." />;
}