import { createFileRoute } from "@tanstack/react-router";
import { ImpactShell } from "@/components/impact-shell";
import { useLanguage } from "@/components/language-provider";
import { OverviewPage } from "@/components/overview-page";
import { getRouteHead } from "@/components/language-provider";
import { impactDataQueryOptions } from "@/lib/impact-data";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(impactDataQueryOptions()),
  head: () => getRouteHead("/"),
  pendingComponent: OverviewPending,
  errorComponent: OverviewError,
  notFoundComponent: OverviewNotFound,
  component: Index,
});

function OverviewPending() {
  const { t } = useLanguage();
  return <div className="p-8 text-sm text-muted-foreground">{t("page.loadingOverview")}</div>;
}

function OverviewError() {
  const { t } = useLanguage();
  return <div role="alert" className="p-8 text-sm text-danger">{t("page.overviewLoadError")}</div>;
}

function OverviewNotFound() {
  const { t } = useLanguage();
  return <div className="p-8 text-sm text-muted-foreground">{t("page.overviewNotFound")}</div>;
}

function Index() {
  return (
    <ImpactShell>
      <OverviewPage />
    </ImpactShell>
  );
}