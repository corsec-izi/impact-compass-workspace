import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Newspaper } from "lucide-react";
import { EmptyState, MoreLink, Panel, PanelHeader, Pill } from "@/components/dashboard/primitives";
import { safeHttpUrl } from "@/lib/dashboard-model";
import type { MediaArticle } from "@/lib/dashboard-model";
import { useNews } from "@/hooks/use-news";
import { articlePreviewQueryOptions } from "@/lib/news-data";
import { useCopy } from "@/lib/ui-copy";

const GOOGLE_LINK = /^https:\/\/news\.google\.com\/rss\/articles\//;

/** True once the element has scrolled near the screen, so pictures load only when needed. */
function useNearScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || near) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near]);
  return { ref, near };
}

function Thumbnail({ src }: { src: string | null }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="h-20 w-24 shrink-0 rounded-lg bg-muted object-cover"
      />
    );
  }
  return (
    <span className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
      <Newspaper className="h-6 w-6" aria-hidden="true" />
    </span>
  );
}

export function ArticleItem({ article }: { article: MediaArticle }) {
  const { c, format } = useCopy();
  const { ref, near } = useNearScreen<HTMLElement>();
  const stored = article.thumbnail_url ? safeHttpUrl(article.thumbnail_url) : null;
  const needsPreview = !stored && GOOGLE_LINK.test(article.source_url);
  const preview = useQuery({
    ...articlePreviewQueryOptions(article.source_url),
    enabled: needsPreview && near,
  });
  const source = safeHttpUrl(preview.data?.url ?? article.source_url);
  const thumbnail = stored ?? (preview.data?.image ? safeHttpUrl(preview.data.image) : null);
  return (
    <article ref={ref} className="flex gap-3">
      {needsPreview && preview.isLoading && near ? (
        <span className="h-20 w-24 shrink-0 animate-pulse rounded-lg bg-muted" aria-hidden="true" />
      ) : (
        <Thumbnail key={thumbnail ?? "none"} src={thumbnail} />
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
        {article.excerpt && (
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {article.excerpt}
          </p>
        )}
        {article.relevance_status === "pending" && (
          <div className="mt-1.5">
            <Pill tone="under_review">{c("mediaPending")}</Pill>
          </div>
        )}
      </div>
    </article>
  );
}

export function MediaPanel() {
  const { c } = useCopy();
  const { articles, isLoading, failed } = useNews();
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
      ) : isLoading ? (
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          {c("mediaLoading")}
        </p>
      ) : (
        <EmptyState
          icon={Newspaper}
          title={c("mediaEmptyTitle")}
          text={failed ? c("mediaFailed") : c("mediaEmptyText")}
        />
      )}
    </Panel>
  );
}
