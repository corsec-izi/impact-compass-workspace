import { createFileRoute } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { getRouteHead } from "@/components/language-provider";
import { GeographyPage } from "@/components/pages/geography-page";
import { WorkspaceError, WorkspacePending } from "@/components/workspace-page";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/geography")({
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => getRouteHead("/geography"),
  pendingComponent: WorkspacePending,
  errorComponent: WorkspaceError,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <ImpactShell>
      <GeographyPage />
    </ImpactShell>
  );
}
