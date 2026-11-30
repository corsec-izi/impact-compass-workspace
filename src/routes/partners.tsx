import { createFileRoute } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { getRouteHead } from "@/components/language-provider";
import { PartnersPage } from "@/components/pages/partners-page";
import { WorkspaceError, WorkspacePending } from "@/components/workspace-page";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/partners")({
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => getRouteHead("/partners"),
  pendingComponent: WorkspacePending,
  errorComponent: WorkspaceError,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <ImpactShell>
      <PartnersPage />
    </ImpactShell>
  );
}
