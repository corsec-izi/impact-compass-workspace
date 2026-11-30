import { createFileRoute } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { getRouteHead } from "@/components/language-provider";
import { DocumentationPage } from "@/components/pages/documentation-page";
import { WorkspaceError, WorkspacePending } from "@/components/workspace-page";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/documentation")({
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => getRouteHead("/documentation"),
  pendingComponent: WorkspacePending,
  errorComponent: WorkspaceError,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <ImpactShell>
      <DocumentationPage />
    </ImpactShell>
  );
}
