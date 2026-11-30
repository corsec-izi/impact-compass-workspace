import type { ImpactData } from "@/lib/impact-types";

/**
 * News discovery for "Berita & Media". Reads Google News search feeds, keeps only
 * articles that are clearly about UPZDK Permata Bank Syariah, and never invents
 * results: when the feeds cannot be read, the list is simply empty.
 */

export type NewsArticle = ImpactData["mediaArticles"][number];

export type NewsResult = {
  articles: NewsArticle[];
  fetchedAt: string | null;
  failed: boolean;
};

/** Search phrases sent to Google News. Override with NEWS_QUERIES (separate with "|"). */
export const DEFAULT_NEWS_QUERIES = [
  '"UPZDK" Permata',
  '"Permata Bank Syariah" zakat',
  '"Permata Syariah" zakat',
  '"Unit Pengumpul Zakat dan Dana Kebajikan" Permata',
];

/** Words that mark an article about Permata as being about its zakat and social work. */
const SOCIAL_WORDS = [
  "upzdk",
  "zakat",
  "kebajikan",
  "sedekah",
  "infak",
  "infaq",
  "wakaf",
  "santunan",
  "yatim",
  "penerima manfaat",
  "bantuan",
  "beasiswa",
  "penyaluran",
  "kemanusiaan",
  "dhuafa",
  "csr",
  "sosial",
  "donasi",
  "peduli",
  "bencana",
  "banjir",
  "khitan",
  "sunat",
  "masjid",
  "madrasah",
  "pesantren",
  "laz",
  "baznas",
  "inisiatif zakat",
];

export function newsFeedUrl(query: string) {
  const params = new URLSearchParams({ q: query, hl: "id", gl: "ID", ceid: "ID:id" });
  return `https://news.google.com/rss/search?${params}`;
}

function decode(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function stripTags(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tag(xml: string, name: string) {
  const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decode(match[1] ?? "").trim() : "";
}

export function isAboutUpzdk(text: string) {
  const normalized = text.toLowerCase();
  if (normalized.includes("upzdk")) return true;
  return normalized.includes("permata") && SOCIAL_WORDS.some((word) => normalized.includes(word));
}

const headlineKey = (headline: string) =>
  headline
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Reads one RSS feed into articles. Publisher names are taken from the feed's <source> tag. */
export function parseNewsFeed(xml: string, now: string): NewsArticle[] {
  const items = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  return items.flatMap((item) => {
    const publisher = tag(item, "source");
    let headline = stripTags(tag(item, "title"));
    // Google News appends " - Publisher" to every title.
    if (publisher && headline.endsWith(` - ${publisher}`)) {
      headline = headline.slice(0, -(publisher.length + 3)).trim();
    }
    const link = tag(item, "link");
    const description = stripTags(tag(item, "description"));
    const published = Date.parse(tag(item, "pubDate"));
    if (!headline || !/^https?:\/\//i.test(link)) return [];
    if (!isAboutUpzdk(`${headline} ${description}`)) return [];
    return [
      {
        article_id: link,
        source_url: link,
        publisher: publisher || new URL(link).hostname,
        headline,
        excerpt: "",
        published_at: Number.isNaN(published) ? null : new Date(published).toISOString(),
        discovered_at: now,
        mention_type: "news",
        relevance_status: "verified",
        thumbnail_url: null,
        duplicate_of: null,
        topic: null,
        created_at: now,
        updated_at: now,
      },
    ];
  });
}

/** Merges several feeds, drops repeats of the same story and keeps the newest first. */
export function mergeArticles<T extends Pick<NewsArticle, "headline" | "published_at">>(
  lists: T[][],
  limit = 30,
): T[] {
  const seen = new Set<string>();
  return lists
    .flat()
    .sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""))
    .filter((article) => {
      const keyed = headlineKey(article.headline);
      if (seen.has(keyed)) return false;
      seen.add(keyed);
      return true;
    })
    .slice(0, limit);
}

export async function fetchNews(
  queries: string[],
  fetcher: typeof fetch = fetch,
  now = new Date(),
): Promise<NewsResult> {
  const stamp = now.toISOString();
  const results = await Promise.allSettled(
    queries.map(async (query) => {
      const response = await fetcher(newsFeedUrl(query), {
        headers: { "User-Agent": "ULZ-Impact-Dashboard/1.0", Accept: "application/rss+xml" },
      });
      if (!response.ok) throw new Error(`News feed answered ${response.status}`);
      return parseNewsFeed(await response.text(), stamp);
    }),
  );
  const lists = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
  return {
    articles: mergeArticles(lists),
    fetchedAt: lists.length ? stamp : null,
    failed: lists.length === 0,
  };
}

export function newsQueriesFromEnv(env: Record<string, string | undefined>) {
  const custom = env["NEWS_QUERIES"]
    ?.split("|")
    .map((query) => query.trim())
    .filter(Boolean);
  return custom?.length ? custom : DEFAULT_NEWS_QUERIES;
}
