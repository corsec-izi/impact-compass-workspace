import { describe, expect, it } from "vitest";
import {
  findArticlePreview,
  findPageImage,
  isPublicHttpsUrl,
  resolveGoogleNewsUrl,
} from "@/lib/news-images";

const page = (meta: string) => `<html><head><title>x</title>${meta}</head><body>isi</body></html>`;

describe("article pictures", () => {
  it("reads og:image, twitter:image and image_src", () => {
    expect(
      findPageImage(
        page('<meta property="og:image" content="https://cdn.kompas.id/a.jpg?x=1&amp;y=2">'),
        "https://kompas.id/a",
      ),
    ).toBe("https://cdn.kompas.id/a.jpg?x=1&y=2");
    expect(
      findPageImage(
        page('<meta content="/img/b.png" name="twitter:image">'),
        "https://detik.com/news/1",
      ),
    ).toBe("https://detik.com/img/b.png");
    expect(
      findPageImage(page('<link rel="image_src" href="http://a.id/c.jpg">'), "https://a.id/"),
    ).toBe("https://a.id/c.jpg");
    expect(findPageImage(page(""), "https://a.id/")).toBeNull();
  });

  it("only follows public https addresses", () => {
    expect(isPublicHttpsUrl("https://www.kompas.id/a")).toBe(true);
    expect(isPublicHttpsUrl("http://www.kompas.id/a")).toBe(false);
    expect(isPublicHttpsUrl("https://localhost/a")).toBe(false);
    expect(isPublicHttpsUrl("https://10.0.0.1/a")).toBe(false);
    expect(isPublicHttpsUrl("https://[::1]/a")).toBe(false);
  });

  it("decodes older Google News links without any request", async () => {
    const id = btoa("\x08\x13\x22\x1ahttps://www.antaranews.com/berita/1\xd2\x01\x00")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const never = (async () => {
      throw new Error("no request expected");
    }) as typeof fetch;
    expect(
      await resolveGoogleNewsUrl(`https://news.google.com/rss/articles/${id}?oc=5`, never),
    ).toBe("https://www.antaranews.com/berita/1");
  });

  it("asks Google for newer links, then reads the publisher's picture", async () => {
    const calls: string[] = [];
    const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push(url);
      if (url.startsWith("https://news.google.com/rss/articles/")) {
        return new Response('<c-wiz data-n-a-sg="SIG" data-n-a-ts="1730000000"></c-wiz>');
      }
      if (url.includes("batchexecute")) {
        const body = decodeURIComponent(String(init?.body).replace("f.req=", ""));
        expect(body).toContain("AU_yqLabc");
        expect(body).toContain("SIG");
        const inner = JSON.stringify(["garturlres", "https://www.republika.co.id/berita/upzdk", 1]);
        return new Response(`)]}'\n\n${JSON.stringify([["wrb.fr", "Fbv4je", inner]])}\n\n`);
      }
      if (url === "https://www.republika.co.id/berita/upzdk") {
        return new Response(
          page('<meta property="og:image" content="https://static.republika.co.id/u.jpg">'),
        );
      }
      return new Response("", { status: 404 });
    }) as typeof fetch;

    const preview = await findArticlePreview(
      "https://news.google.com/rss/articles/AU_yqLabc?oc=5",
      fetcher,
    );
    expect(preview).toEqual({
      url: "https://www.republika.co.id/berita/upzdk",
      image: "https://static.republika.co.id/u.jpg",
    });
    expect(calls).toHaveLength(3);
  });

  it("keeps the plain icon when any step fails", async () => {
    const failing = (async () => new Response("", { status: 500 })) as typeof fetch;
    expect(
      await findArticlePreview("https://news.google.com/rss/articles/AU_yqLx", failing),
    ).toEqual({
      url: "https://news.google.com/rss/articles/AU_yqLx",
      image: null,
    });
    const throwing = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    expect((await findArticlePreview("https://www.kompas.id/a", throwing)).image).toBeNull();
  });
});
