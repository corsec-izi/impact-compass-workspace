/**
 * Finds the picture of a news article the way social media previews do: follow the
 * link to the publisher's page and read its og:image tag. Google News links are first
 * turned back into the publisher's address. Every step may fail; the caller then keeps
 * the plain icon.
 */

export type ArticlePreview = { url: string; image: string | null };

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
  "Accept-Language": "id,en;q=0.8",
};

const TIMEOUT_MS = 4000;

/** Only public web addresses: no local or private network hosts. */
export function isPublicHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(":")) return false;
    return true;
  } catch {
    return false;
  }
}

function attributes(tagText: string) {
  const found: Record<string, string> = {};
  for (const match of tagText.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
    found[match[1]!.toLowerCase()] = match[3] ?? match[4] ?? "";
  }
  return found;
}

const unescape = (value: string) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'");

/** The page's preview picture from og:image, twitter:image or image_src. */
export function findPageImage(html: string, pageUrl: string): string | null {
  const head = html.slice(0, 400_000);
  const wanted = [
    "og:image:secure_url",
    "og:image",
    "og:image:url",
    "twitter:image",
    "twitter:image:src",
  ];
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((match) => attributes(match[0]));
  for (const name of wanted) {
    const meta = metas.find((item) => (item["property"] ?? item["name"])?.toLowerCase() === name);
    if (meta?.["content"]) return absoluteHttps(unescape(meta["content"]), pageUrl);
  }
  const link = [...head.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => attributes(match[0]))
    .find((item) => item["rel"]?.toLowerCase() === "image_src");
  return link?.["href"] ? absoluteHttps(unescape(link["href"]), pageUrl) : null;
}

function absoluteHttps(value: string, base: string) {
  try {
    const url = new URL(value.trim(), base);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Older Google News links carry the publisher address inside the encoded id. */
function decodeOldGoogleId(id: string) {
  try {
    const padded = id
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(id.length / 4) * 4, "=");
    const text = atob(padded);
    if (text.includes("AU_yqL")) return null;
    return text.match(/https?:\/\/[\x21-\x7e]+/)?.[0] ?? null;
  } catch {
    return null;
  }
}

/** Turns a news.google.com article link back into the publisher's own address. */
export async function resolveGoogleNewsUrl(link: string, fetcher: typeof fetch = fetch) {
  const url = new URL(link);
  if (url.hostname !== "news.google.com") return link;
  const id = url.pathname.split("/").filter(Boolean).pop() ?? "";
  if (!id) return null;
  const direct = decodeOldGoogleId(id);
  if (direct) return direct;

  const page = await fetcher(`https://news.google.com/rss/articles/${id}`, {
    headers: BROWSER_HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!page.ok) return null;
  const html = await page.text();
  const signature = html.match(/data-n-a-sg="([^"]+)"/)?.[1];
  const timestamp = html.match(/data-n-a-ts="([^"]+)"/)?.[1];
  if (!signature || !timestamp) return null;

  const request = JSON.stringify([
    "garturlreq",
    [
      [
        "X",
        "X",
        ["X", "X"],
        null,
        null,
        1,
        1,
        "US:en",
        null,
        1,
        null,
        null,
        null,
        null,
        null,
        0,
        1,
      ],
      "X",
      "X",
      1,
      [1, 1, 1],
      1,
      1,
      null,
      0,
      0,
      null,
      0,
    ],
    id,
    Number(timestamp),
    signature,
  ]);
  const answer = await fetcher("https://news.google.com/_/DotsSplashUi/data/batchexecute", {
    method: "POST",
    headers: {
      ...BROWSER_HEADERS,
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: `f.req=${encodeURIComponent(JSON.stringify([[["Fbv4je", request, null, "generic"]]]))}`,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!answer.ok) return null;
  const text = await answer.text();
  try {
    const outer = JSON.parse(text.split("\n\n")[1] ?? "") as unknown[][];
    const inner = JSON.parse(String(outer[0]?.[2] ?? "")) as unknown[];
    const resolved = inner[1];
    return typeof resolved === "string" ? resolved : null;
  } catch {
    return null;
  }
}

export async function findArticlePreview(
  link: string,
  fetcher: typeof fetch = fetch,
): Promise<ArticlePreview> {
  let url = link;
  try {
    url = (await resolveGoogleNewsUrl(link, fetcher)) ?? link;
    if (!isPublicHttpsUrl(url) || url.startsWith("https://news.google.com/")) {
      return { url: link, image: null };
    }
    const page = await fetcher(url, {
      headers: { ...BROWSER_HEADERS, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!page.ok) return { url, image: null };
    const image = findPageImage(await page.text(), page.url || url);
    return { url, image: image && isPublicHttpsUrl(image) ? image : null };
  } catch {
    return { url, image: null };
  }
}
