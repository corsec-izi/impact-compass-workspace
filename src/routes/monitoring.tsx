import { createFileRoute } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { getRouteHead } from "@/components/language-provider";
import { MonitoringPage } from "@/components/pages/monitoring-page";
import { WorkspaceError, WorkspacePending } from "@/components/workspace-page";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/monitoring")({
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => getRouteHead("/monitoring"),
  pendingComponent: WorkspacePending,
  errorComponent: WorkspaceError,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <ImpactShell>
      <MonitoringPage />
    </ImpactShell>
  );
}
