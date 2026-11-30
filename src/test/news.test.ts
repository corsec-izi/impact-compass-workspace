import { describe, expect, it } from "vitest";
import {
  DEFAULT_NEWS_QUERIES,
  fetchNews,
  isAboutUpzdk,
  mergeArticles,
  newsFeedUrl,
  newsQueriesFromEnv,
  parseBingFeed,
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

const bingItem = (
  title: string,
  source: string,
  date: string,
  target: string,
  image: string,
  description = "",
) => `
  <item>
    <title>${title}</title>
    <link>http://www.bing.com/news/apiclick.aspx?ref=FexRss&amp;aid=&amp;url=${encodeURIComponent(target)}&amp;c=1</link>
    <description>${description}</description>
    <pubDate>${date}</pubDate>
    ${image ? `<News:Image>${image}</News:Image>` : ""}
    <News:Source>${source}</News:Source>
  </item>`;

const bingFeed = (...items: string[]) =>
  `<?xml version="1.0"?><rss xmlns:News="https://www.bing.com/news/search?q=x&amp;format=rss"><channel>${items.join("")}</channel></rss>`;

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

  it("searches Google News and Bing for every phrase, and never invents results", async () => {
    const asked: string[] = [];
    const ok = (async (input: RequestInfo | URL) => {
      const url = String(input);
      asked.push(url);
      return new Response(
        url.includes("bing.com")
          ? bingFeed(
              bingItem(
                "UPZDK Salurkan Bantuan",
                "Kompas",
                "Mon, 02 Nov 2026 01:00:00 GMT",
                "https://www.kompas.id/upzdk",
                "https://www.bing.com/th?id=OVFT.abc&pid=News",
              ),
            )
          : feed(
              item(
                "UPZDK Salurkan Bantuan",
                "Kompas",
                "Mon, 02 Nov 2026 01:00:00 GMT",
                "https://news.google.com/rss/articles/CBMiX",
              ),
            ),
      );
    }) as typeof fetch;
    const result = await fetchNews(DEFAULT_NEWS_QUERIES, ok, new Date(NOW));
    expect(asked).toHaveLength(DEFAULT_NEWS_QUERIES.length * 2);
    expect(asked.some((url) => url.includes("news.google.com/rss/search"))).toBe(true);
    expect(asked.some((url) => url.includes("bing.com/news/search"))).toBe(true);
    expect(result).toMatchObject({ failed: false, fetchedAt: NOW });
    expect(result.articles).toHaveLength(1);
    expect(result.articles[0]).toMatchObject({
      source_url: "https://www.kompas.id/upzdk",
      thumbnail_url: "https://www.bing.com/th?id=OVFT.abc&pid=News",
    });

    const down = (async () => new Response("", { status: 503 })) as typeof fetch;
    expect(await fetchNews(DEFAULT_NEWS_QUERIES, down, new Date(NOW))).toEqual({
      articles: [],
      fetchedAt: null,
      failed: true,
    });
  });

  it("reads Bing items with the publisher link, excerpt and picture", () => {
    const [article] = parseBingFeed(
      bingFeed(
        bingItem(
          "Permata Bank Syariah Salurkan Zakat ke 16 Provinsi",
          "Infobanknews",
          "Fri, 09 Oct 2026 02:00:00 GMT",
          "https://infobanknews.com/zakat",
          "https://www.bing.com/th?id=OVFT.x&amp;pid=News",
          "UPZDK menyalurkan dana zakat untuk pendidikan dan kesehatan.",
        ),
        bingItem(
          "Permata Bank rilis aplikasi",
          "Kontan",
          "Fri, 09 Oct 2026 02:00:00 GMT",
          "https://kontan.co.id/a",
          "",
        ),
      ),
      NOW,
    );
    expect(article).toMatchObject({
      source_url: "https://infobanknews.com/zakat",
      publisher: "Infobanknews",
      excerpt: "UPZDK menyalurkan dana zakat untuk pendidikan dan kesehatan.",
      thumbnail_url: "https://www.bing.com/th?id=OVFT.x&pid=News",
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
