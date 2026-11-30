import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { fetchNews, newsQueriesFromEnv } from "@/lib/news";
import type { NewsResult } from "@/lib/news";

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
