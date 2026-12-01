import { describe, expect, it } from "vitest";
import { extractFolderId, fetchPhoto, listDocumentation, sizedThumbnail } from "@/lib/google-drive";
import { attachDocumentation, parseSheetTabs } from "@/lib/sheet-data";
import type { SheetTabs } from "@/lib/sheet-data";
import fixture from "./fixtures/master-sheet.json";

const data = parseSheetTabs(fixture as SheetTabs);

const photo = (id: string, parent: string, name = `${id}.jpg`) => ({
  id,
  name,
  mimeType: "image/jpeg",
  createdTime: "2026-11-20T03:00:00.000Z",
  parents: [parent],
  thumbnailLink: `https://lh3.googleusercontent.com/drive-storage/${id}=s220`,
});

describe("documentation photos from Google Drive", () => {
  it("links each subfolder to the program with the same name", () => {
    const result = attachDocumentation(data, {
      root: { id: "root" },
      folders: [
        { id: "f1", name: "Beasiswa Langkah Cendekia" },
        { id: "f2", name: "majelis qur'an  komunitas" },
        { id: "f3", name: "Program Lama" },
      ],
      photos: [photo("p1", "f1"), photo("p2", "f2"), photo("p3", "f3")],
    });
    expect(result.documents.map((document) => [document.document_id, document.program_id])).toEqual(
      [
        ["p1", "Beasiswa Langkah Cendekia"],
        ["p2", "Majelis Qur’an Komunitas"],
      ],
    );
    expect(result.documents[0]).toMatchObject({
      approved_for_publication: true,
      document_type: "photo",
    });
    expect(result.issues).toEqual([
      'Folder dokumentasi "Program Lama" tidak sama dengan nama program mana pun, fotonya belum ditampilkan.',
    ]);
  });

  it("finds the shared folder by name, then its subfolders and their pictures", async () => {
    const searches: string[] = [];
    const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
      expect((init?.headers as Record<string, string>)["Authorization"]).toBe("Bearer t");
      const q = new URL(String(input)).searchParams.get("q") ?? "";
      searches.push(q);
      if (q.startsWith("name = 'Dokumentasi Dashboard ULZ'")) {
        return Response.json({ files: [{ id: "root", name: "Dokumentasi Dashboard ULZ" }] });
      }
      if (q.startsWith("'root' in parents")) {
        return Response.json({ files: [{ id: "f1", name: "Beasiswa Langkah Cendekia" }] });
      }
      return Response.json({ files: [photo("p1", "f1")] });
    }) as typeof fetch;
    const listing = await listDocumentation("t", null, fetcher);
    expect(listing.root?.id).toBe("root");
    expect(listing.photos.map((item) => item.id)).toEqual(["p1"]);
    expect(searches[2]).toBe(
      "('f1' in parents) and mimeType contains 'image/' and trashed = false",
    );
  });

  it("reports a missing folder without failing", async () => {
    const fetcher = (async () => Response.json({ files: [] })) as typeof fetch;
    expect(await listDocumentation("t", null, fetcher)).toEqual({
      root: null,
      folders: [],
      photos: [],
    });
    expect(extractFolderId("https://drive.google.com/drive/folders/1fisXX_y-z?usp=sharing")).toBe(
      "1fisXX_y-z",
    );
  });

  it("asks Drive for a picture of the right size, with a fallback to the original", async () => {
    expect(sizedThumbnail("https://lh3.googleusercontent.com/x=s220", 800)).toBe(
      "https://lh3.googleusercontent.com/x=s800",
    );
    const asked: string[] = [];
    const fetcher = (async (input: RequestInfo | URL) => {
      asked.push(String(input));
      return String(input).includes("alt=media")
        ? new Response("image", { headers: { "Content-Type": "image/png" } })
        : new Response("", { status: 404 });
    }) as typeof fetch;
    const response = await fetchPhoto("t", { ...photo("p9", "f1"), size: "1000" }, 400, fetcher);
    expect(await response?.text()).toBe("image");
    expect(asked).toEqual([
      "https://lh3.googleusercontent.com/drive-storage/p9=s400",
      "https://www.googleapis.com/drive/v3/files/p9?alt=media",
    ]);
    const { thumbnailLink: _unused, ...withoutThumbnail } = photo("p8", "f1");
    const huge = { ...withoutThumbnail, size: "9000000" };
    expect(await fetchPhoto("t", huge, 400, fetcher)).toBeNull();
  });
});
