import { Newspaper } from "lucide-react";
import { ArticleItem } from "@/components/dashboard/media";
import { EmptyState, Panel } from "@/components/dashboard/primitives";
import { useNews } from "@/hooks/use-news";
import { useCopy } from "@/lib/ui-copy";

export function MediaPage() {
  const { articles, fetchedAt, isLoading, failed } = useNews();
  const { c, format } = useCopy();

  return (
    <div className="space-y-4">
      {fetchedAt && (
        <p className="text-xs text-muted-foreground">
          {c("mediaSource", { date: format.dateTime(fetchedAt) })}
        </p>
      )}
      {articles.length ? (
        <Panel>
          <ul className="divide-y divide-border">
            {articles.map((article) => (
              <li key={article.article_id} className="py-4 first:pt-0 last:pb-0">
                <ArticleItem article={article} />
              </li>
            ))}
          </ul>
        </Panel>
      ) : isLoading ? (
        <p role="status" className="py-12 text-center text-sm text-muted-foreground">
          {c("mediaLoading")}
        </p>
      ) : (
        <EmptyState
          icon={Newspaper}
          title={c("mediaEmptyTitle")}
          text={failed ? c("mediaFailed") : c("mediaEmptyText")}
        />
      )}
    </div>
  );
}
