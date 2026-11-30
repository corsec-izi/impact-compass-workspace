import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { getRouteHead } from "@/components/language-provider";
import { ProgramsPage } from "@/components/pages/programs-page";
import { WorkspaceError, WorkspacePending } from "@/components/workspace-page";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/programs")({
  validateSearch: (search: Record<string, unknown>): { pillar?: string } =>
    typeof search["pillar"] === "string" ? { pillar: search["pillar"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => getRouteHead("/programs"),
  pendingComponent: WorkspacePending,
  errorComponent: WorkspaceError,
  component: ProgramsRoute,
});

function ProgramsRoute() {
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const { pillar } = Route.useSearch();
  const navigate = Route.useNavigate();
  if (pathname.replace(/\/$/, "") !== "/programs") return <Outlet />;
  return (
    <ImpactShell>
      <ProgramsPage
        pillar={pillar}
        onPillarChange={(next) =>
          void navigate({ search: next ? { pillar: next } : {}, replace: true })
        }
      />
    </ImpactShell>
  );
}
