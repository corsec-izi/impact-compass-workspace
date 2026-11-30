import { useState } from "react";
import { Newspaper } from "lucide-react";
import { ArticleItem } from "@/components/dashboard/media";
import { EmptyState, Panel, SegmentedControl } from "@/components/dashboard/primitives";
import { useDashboard } from "@/hooks/use-dashboard";
import { publishedArticles } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";

type Filter = "all" | "verified" | "pending";

export function MediaPage() {
  const { data } = useDashboard();
  const { c, format } = useCopy();
  const [filter, setFilter] = useState<Filter>("all");
  const articles = publishedArticles(data.mediaArticles);
  const visible = articles.filter(
    (article) => filter === "all" || article.relevance_status === filter,
  );
  const lastRun = (data.mediaSyncLogs as Array<{ started_at: string }>)[0]?.started_at;

  return (
    <div className="space-y-4">
      {articles.length > 0 && (
        <SegmentedControl<Filter>
          label={c("status")}
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: c("filterAll") },
            { value: "verified", label: c("mediaVerified") },
            { value: "pending", label: c("mediaPending") },
          ]}
        />
      )}
      {lastRun && (
        <p className="text-xs text-muted-foreground">
          {c("lastSearch", { date: format.date(lastRun) })}
        </p>
      )}
      {visible.length ? (
        <Panel>
          <ul className="divide-y divide-border">
            {visible.map((article) => (
              <li key={article.article_id} className="py-4 first:pt-0 last:pb-0">
                <ArticleItem article={article} />
              </li>
            ))}
          </ul>
        </Panel>
      ) : (
        <EmptyState
          icon={Newspaper}
          title={articles.length ? c("noMatches") : c("mediaEmptyTitle")}
          {...(articles.length ? {} : { text: c("mediaEmptyText") })}
        />
      )}
    </div>
  );
}
