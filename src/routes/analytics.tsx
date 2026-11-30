import { createFileRoute } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { getRouteHead } from "@/components/language-provider";
import { AnalyticsPage } from "@/components/pages/analytics-page";
import { WorkspaceError, WorkspacePending } from "@/components/workspace-page";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/analytics")({
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => getRouteHead("/analytics"),
  pendingComponent: WorkspacePending,
  errorComponent: WorkspaceError,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <ImpactShell>
      <AnalyticsPage />
    </ImpactShell>
  );
}
