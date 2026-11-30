import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { title: "Partner Management | ULZ Impact Dashboard" },
      { name: "description", content: "Review partner organizations and their program delivery." },
      { property: "og:title", content: "Partner Management | ULZ Impact Dashboard" },
      { property: "og:description", content: "Review partner organizations and their program delivery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnersPage,
});

function PartnersPage() {
  return <WorkspaceRouteNotice title="Partner Management" description="Organization access, active programs, and reporting performance." />;
}