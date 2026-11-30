import { createFileRoute } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { OverviewPage } from "@/components/overview-page";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => ({
    meta: [
      { title: "Management Overview | ULZ Impact Dashboard" },
      { name: "description", content: "Monitor program delivery, verified reach, and partner reporting across ULZ initiatives." },
      { property: "og:title", content: "Management Overview | ULZ Impact Dashboard" },
      { property: "og:description", content: "Monitor program delivery, verified reach, and partner reporting across ULZ initiatives." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => <div className="p-8 text-sm text-muted-foreground">Loading impact overview…</div>,
  errorComponent: () => <div role="alert" className="p-8 text-sm text-danger">Impact overview could not be loaded.</div>,
  notFoundComponent: () => <div className="p-8 text-sm text-muted-foreground">Overview not found.</div>,
  component: Index,
});

function Index() {
  return (
    <ImpactShell>
      <OverviewPage />
    </ImpactShell>
  );
}