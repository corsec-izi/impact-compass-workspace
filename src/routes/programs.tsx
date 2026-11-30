import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";

export const Route = createFileRoute("/programs")({
  head: () => ({
    meta: [
      { title: "Program Portfolio | ULZ Impact Dashboard" },
      { name: "description", content: "Review program objectives, implementation progress, and impact indicators." },
      { property: "og:title", content: "Program Portfolio | ULZ Impact Dashboard" },
      { property: "og:description", content: "Review program objectives, implementation progress, and impact indicators." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgramsRoute,
});

function ProgramsRoute() {
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  if (pathname === "/programs") {
    return <WorkspaceRouteNotice title="Program Portfolio" description="Program objectives, locations, implementation progress, and impact indicators." />;
  }
  return <Outlet />;
}