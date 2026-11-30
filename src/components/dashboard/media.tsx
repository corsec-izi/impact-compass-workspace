import { Newspaper } from "lucide-react";
import { EmptyState, MoreLink, Panel, PanelHeader, Pill } from "@/components/dashboard/primitives";
import { safeHttpUrl } from "@/lib/dashboard-model";
import type { MediaArticle } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";

export function ArticleItem({ article }: { article: MediaArticle }) {
  const { c, format } = useCopy();
  const source = safeHttpUrl(article.source_url);
  const thumbnail = article.thumbnail_url ? safeHttpUrl(article.thumbnail_url) : null;
  return (
    <article className="flex gap-3">
      {thumbnail ? (
        <img
          src={thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-20 w-24 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <span className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
          <Newspaper className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 text-[11px]">
          <span className="font-semibold text-info-strong">{article.publisher}</span>
          {article.published_at && (
            <time dateTime={article.published_at} className="text-muted-foreground">
              {format.date(article.published_at)}
            </time>
          )}
        </div>
        <h3 className="mt-1 text-sm font-bold leading-5">
          {source ? (
            <a href={source} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {article.headline}
              <span className="sr-only"> {c("newTab")}</span>
            </a>
          ) : (
            article.headline
          )}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
          {article.excerpt}
        </p>
        {article.relevance_status === "pending" && (
          <div className="mt-1.5">
            <Pill tone="under_review">{c("mediaPending")}</Pill>
          </div>
        )}
      </div>
    </article>
  );
}

export function MediaPanel({ articles }: { articles: MediaArticle[] }) {
  const { c } = useCopy();
  return (
    <Panel>
      <PanelHeader
        title={c("mediaTitle")}
        icon={Newspaper}
        action={<MoreLink to="/media">{c("seeAll")}</MoreLink>}
      />
      {articles.length ? (
        <ul className="divide-y divide-border">
          {articles.slice(0, 3).map((article) => (
            <li key={article.article_id} className="py-3 first:pt-0">
              <ArticleItem article={article} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Newspaper} title={c("mediaEmptyTitle")} text={c("mediaEmptyText")} />
      )}
    </Panel>
  );
}
