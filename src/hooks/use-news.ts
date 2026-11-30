import { useQuery } from "@tanstack/react-query";
import { useDashboard } from "@/hooks/use-dashboard";
import { mergeArticles } from "@/lib/news";
import { newsQueryOptions } from "@/lib/news-data";
import { publishedArticles } from "@/lib/dashboard-model";

/** News found online, together with any articles already stored in the database. */
export function useNews() {
  const { data } = useDashboard();
  const query = useQuery(newsQueryOptions());
  const stored = publishedArticles(data.mediaArticles).filter(
    (article) => article.relevance_status === "verified",
  );
  return {
    articles: mergeArticles([query.data?.articles ?? [], stored], 50),
    fetchedAt: query.data?.fetchedAt ?? null,
    isLoading: query.isLoading,
    failed: Boolean(query.data?.failed || query.isError),
  };
}
