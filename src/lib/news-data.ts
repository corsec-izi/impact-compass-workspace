import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { fetchNews, newsQueriesFromEnv } from "@/lib/news";
import type { NewsResult } from "@/lib/news";
import { findArticlePreview } from "@/lib/news-images";
import type { ArticlePreview } from "@/lib/news-images";

/** How long one round of news searches is reused. */
const NEWS_CACHE_MS = 30 * 60 * 1000;
let newsCache: { at: number; result: NewsResult } | null = null;

export const loadNews = createServerFn({ method: "GET" }).handler(async (): Promise<NewsResult> => {
  if (newsCache && Date.now() - newsCache.at < NEWS_CACHE_MS) return newsCache.result;
  try {
    const result = await fetchNews(newsQueriesFromEnv(process.env));
    if (!result.failed) {
      newsCache = { at: Date.now(), result };
      return result;
    }
  } catch (error) {
    console.error("[news] search failed", error);
  }
  // Keep the last good search rather than showing nothing.
  return newsCache?.result ?? { articles: [], fetchedAt: null, failed: true };
});

export const newsQueryOptions = () =>
  queryOptions({
    queryKey: ["news", "upzdk"],
    queryFn: () => loadNews(),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  });

const previewCache = new Map<string, ArticlePreview>();
const GOOGLE_ARTICLE = /^https:\/\/news\.google\.com\/rss\/articles\/[A-Za-z0-9_-]+(\?[\w=&.-]*)?$/;

/** Picture and publisher address for one Google News article; other links are refused. */
export const loadArticlePreview = createServerFn({ method: "GET" })
  .inputValidator((input: { link: string }) => {
    if (typeof input?.link !== "string" || !GOOGLE_ARTICLE.test(input.link)) {
      throw new Error("Unsupported article link");
    }
    return { link: input.link };
  })
  .handler(async ({ data }): Promise<ArticlePreview> => {
    const cached = previewCache.get(data.link);
    if (cached) return cached;
    const preview = await findArticlePreview(data.link);
    if (previewCache.size > 500) previewCache.clear();
    previewCache.set(data.link, preview);
    return preview;
  });

export const articlePreviewQueryOptions = (link: string) =>
  queryOptions({
    queryKey: ["news", "preview", link],
    queryFn: () => loadArticlePreview({ data: { link } }),
    staleTime: Infinity,
    retry: false,
  });
