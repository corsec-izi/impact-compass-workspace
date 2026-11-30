import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { WorkspaceRouteNotice } from "@/components/workspace-route-notice";
import { getRouteHead } from "@/components/language-provider";

export const Route = createFileRoute("/programs")({
  head: () => getRouteHead("/programs"),
  component: ProgramsRoute,
});

function ProgramsRoute() {
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  if (pathname === "/programs") {
    return <WorkspaceRouteNotice titleKey="page.programs" descriptionKey="notice.programsDescription" />;
  }
  return <Outlet />;
}