import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher, useLanguage } from "@/components/language-provider";
import type { MessageKey } from "@/components/language-provider";

type WorkspaceRouteNoticeProps = {
  titleKey: MessageKey;
  descriptionKey: MessageKey;
};

export function WorkspaceRouteNotice({ titleKey, descriptionKey }: WorkspaceRouteNoticeProps) {
  const { t } = useLanguage();
  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground md:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex items-center justify-between gap-3">
          <Button asChild variant="ghost" className="-ml-3">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t("shell.backOverview")}
            </Link>
          </Button>
          <LanguageSwitcher />
        </div>
        <section className="space-y-3 border-y border-border py-8">
          <p className="text-xs font-semibold uppercase text-success">{t("shell.dashboardName")}</p>
          <h1 className="text-3xl font-semibold">{t(titleKey)}</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{t(descriptionKey)}</p>
          <p className="pt-3 text-sm font-medium">{t("notice.unavailable")}</p>
        </section>
      </div>
    </main>
  );
}