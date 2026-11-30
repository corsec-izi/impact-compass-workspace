import { describe, expect, it } from "vitest";
import {
  DEFAULT_NEWS_QUERIES,
  fetchNews,
  isAboutUpzdk,
  mergeArticles,
  newsFeedUrl,
  newsQueriesFromEnv,
  parseNewsFeed,
} from "@/lib/news";

const item = (title: string, source: string, date: string, link: string, description = "") => `
  <item>
    <title>${title} - ${source}</title>
    <link>${link}</link>
    <guid isPermaLink="false">${link}</guid>
    <pubDate>${date}</pubDate>
    <description>${description}</description>
    <source url="https://${source.toLowerCase()}.id">${source}</source>
  </item>`;

const feed = (...items: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Google News</title>${items.join("")}</channel></rss>`;

const NOW = "2026-11-30T15:00:00.000Z";

describe("news about UPZDK Permata Bank Syariah", () => {
  it("reads Google News items and strips the publisher from the title", () => {
    const articles = parseNewsFeed(
      feed(
        item(
          "UPZDK Permata Bank Syariah Jangkau 44.480 Penerima Manfaat",
          "Investortrust",
          "Thu, 08 Oct 2026 06:31:00 GMT",
          "https://news.google.com/rss/articles/abc?oc=5",
        ),
      ),
      NOW,
    );
    expect(articles).toHaveLength(1);
    expect(articles[0]).toMatchObject({
      headline: "UPZDK Permata Bank Syariah Jangkau 44.480 Penerima Manfaat",
      publisher: "Investortrust",
      published_at: "2026-10-08T06:31:00.000Z",
      source_url: "https://news.google.com/rss/articles/abc?oc=5",
      relevance_status: "verified",
    });
  });

  it("decodes entities and CDATA", () => {
    const articles = parseNewsFeed(
      feed(
        item(
          "<![CDATA[Permata Bank Syariah &amp; IZI Gelar Khitanan Massal untuk Dhuafa]]>",
          "Republika",
          "Mon, 30 Nov 2026 01:00:00 GMT",
          "https://news.google.com/rss/articles/def",
        ),
      ),
      NOW,
    );
    expect(articles[0]?.headline).toBe(
      "Permata Bank Syariah & IZI Gelar Khitanan Massal untuk Dhuafa",
    );
  });

  it("keeps only stories about Permata's zakat and social programs", () => {
    expect(isAboutUpzdk("UPZDK salurkan bantuan banjir")).toBe(true);
    expect(isAboutUpzdk("Permata Bank Syariah salurkan zakat ke 16 provinsi")).toBe(true);
    expect(isAboutUpzdk("Permata Bank luncurkan kartu kredit baru")).toBe(false);
    expect(isAboutUpzdk("Lembaga lain salurkan zakat")).toBe(false);
    expect(isAboutUpzdk("Permata Bank Syariah dan IZI gelar khitanan massal")).toBe(true);
    const articles = parseNewsFeed(
      feed(
        item(
          "Saham Permata Bank naik",
          "Kontan",
          "Mon, 30 Nov 2026 01:00:00 GMT",
          "https://a.id/1",
        ),
        item(
          "Permata Syariah santuni anak yatim",
          "Detik",
          "Mon, 30 Nov 2026 01:00:00 GMT",
          "https://a.id/2",
        ),
        item("Tanpa link", "Detik", "Mon, 30 Nov 2026 01:00:00 GMT", "javascript:alert(1)"),
      ),
      NOW,
    );
    expect(articles.map((article) => article.headline)).toEqual([
      "Permata Syariah santuni anak yatim",
    ]);
  });

  it("merges feeds, drops the same story from other searches, newest first", () => {
    const first = parseNewsFeed(
      feed(
        item("UPZDK Salurkan Bantuan", "A", "Mon, 02 Nov 2026 01:00:00 GMT", "https://a.id/1"),
        item("UPZDK Beri Beasiswa", "A", "Mon, 09 Nov 2026 01:00:00 GMT", "https://a.id/2"),
      ),
      NOW,
    );
    const second = parseNewsFeed(
      feed(item("UPZDK salurkan bantuan!", "B", "Mon, 02 Nov 2026 02:00:00 GMT", "https://b.id/1")),
      NOW,
    );
    expect(mergeArticles([first, second]).map((article) => article.headline)).toEqual([
      "UPZDK Beri Beasiswa",
      "UPZDK salurkan bantuan!",
    ]);
  });

  it("searches every phrase and reports a failure instead of inventing results", async () => {
    const asked: string[] = [];
    const ok = (async (input: RequestInfo | URL) => {
      asked.push(String(input));
      return new Response(
        feed(
          item("UPZDK Salurkan Bantuan", "A", "Mon, 02 Nov 2026 01:00:00 GMT", "https://a.id/1"),
        ),
      );
    }) as typeof fetch;
    const result = await fetchNews(DEFAULT_NEWS_QUERIES, ok, new Date(NOW));
    expect(asked).toHaveLength(DEFAULT_NEWS_QUERIES.length);
    expect(asked[0]).toContain("news.google.com/rss/search");
    expect(result).toMatchObject({ failed: false, fetchedAt: NOW });
    expect(result.articles).toHaveLength(1);

    const down = (async () => new Response("", { status: 503 })) as typeof fetch;
    expect(await fetchNews(DEFAULT_NEWS_QUERIES, down, new Date(NOW))).toEqual({
      articles: [],
      fetchedAt: null,
      failed: true,
    });
  });

  it("builds Indonesian search links and accepts custom phrases", () => {
    const url = new URL(newsFeedUrl('"UPZDK" Permata'));
    expect(url.searchParams.get("q")).toBe('"UPZDK" Permata');
    expect(url.searchParams.get("hl")).toBe("id");
    expect(newsQueriesFromEnv({})).toEqual(DEFAULT_NEWS_QUERIES);
    expect(newsQueriesFromEnv({ NEWS_QUERIES: "UPZDK | Permata zakat " })).toEqual([
      "UPZDK",
      "Permata zakat",
    ]);
  });
});
