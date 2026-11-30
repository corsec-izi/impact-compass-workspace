import { generateKeyPairSync, createVerify } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildDashboard } from "@/lib/dashboard-model";
import { extractSpreadsheetId, fetchSheetTabs, sheetConfigFromEnv } from "@/lib/google-sheets";
import { parseSheetTabs, toIsoDate, toNumber } from "@/lib/sheet-data";
import type { SheetTabs } from "@/lib/sheet-data";
import fixture from "./fixtures/master-sheet.json";

const template = fixture as SheetTabs;
const clone = (): SheetTabs => JSON.parse(JSON.stringify(template)) as SheetTabs;

describe("master spreadsheet", () => {
  it("gives the same totals as the demo database", () => {
    const data = parseSheetTabs(template);
    expect(data.issues).toEqual([]);
    expect(data.source).toBe("sheet");
    expect(data.programs).toHaveLength(8);
    expect(data.organizations).toHaveLength(5);
    expect(data.indicators).toHaveLength(8);

    const dashboard = buildDashboard(data, { year: 2026, month: 11 });
    expect(dashboard.totals).toMatchObject({
      reach: 8243,
      services: 15895,
      active: 5,
      underReview: 1,
      completed: 2,
      partners: 5,
      provinces: 5,
    });
    expect(dashboard.attention.awaiting).toBe(11);
    expect(dashboard.updatedAt).toBe("2026-09-28T00:00:00.000Z");
    expect(dashboard.pillars.map((pillar) => [pillar.reach, pillar.target])).toEqual([
      [1291, 2100],
      [3252, 4600],
      [516, 840],
      [984, 1600],
      [2200, 2200],
    ]);
    expect(data.programs[0]).toMatchObject({ start_date: "2026-01-01", end_date: "2026-12-31" });
  });

  it("finds columns by header, so their order can change", () => {
    const tabs = clone();
    const width = tabs["Laporan Bulanan"]![0]!.length;
    tabs["Laporan Bulanan"] = tabs["Laporan Bulanan"]!.map((row) =>
      Array.from({ length: width }, (_, index) => row[index] ?? "").reverse(),
    );
    const dashboard = buildDashboard(parseSheetTabs(tabs), { year: 2026, month: 11 });
    expect(dashboard.totals.reach).toBe(8243);
  });

  it("skips rows it cannot trust and says why", () => {
    const tabs = clone();
    tabs["Program"]!.push([
      "XYZ-1",
      "Program Baru",
      "Olahraga",
      "Mitra UMKM Mandiri",
      "Bali",
      "Denpasar",
      10,
      "Aktif",
    ]);
    tabs["Laporan Bulanan"]!.push(["TIDAK-ADA", 2026, 1, "Terverifikasi", 5, 5]);
    tabs["Laporan Bulanan"]!.push(["EDU-2026-001", 2026, 13, "Terverifikasi", 5, 5]);
    tabs["Laporan Bulanan"]!.push(["EDU-2026-001", 2026, 1, "Selesai", 5, 5]);
    const data = parseSheetTabs(tabs);
    expect(data.programs).toHaveLength(8);
    expect(data.issues).toHaveLength(4);
    expect(data.issues[0]).toContain('pilar "Olahraga"');
    expect(data.issues[1]).toContain('"TIDAK-ADA"');
    expect(data.issues[2]).toContain("Bulan harus 1 sampai 12");
    expect(data.issues[3]).toContain('status "Selesai"');
    expect(buildDashboard(data, { year: 2026, month: 11 }).totals.reach).toBe(8243);
  });

  it("adds a partner missing from the Mitra tab and keeps the newest duplicate report", () => {
    const tabs = clone();
    tabs["Program"]!.push([
      "NEW-1",
      "Program Baru",
      "Dakwah",
      "Mitra Baru",
      "Bali",
      "Denpasar",
      100,
      "Aktif",
      10,
    ]);
    tabs["Laporan Bulanan"]!.push(["NEW-1", 2026, 1, "Terverifikasi", 20, 20, 46050]);
    tabs["Laporan Bulanan"]!.push(["NEW-1", 2026, 1, "Terverifikasi", 30, 30, 46050]);
    const data = parseSheetTabs(tabs);
    expect(data.organizations.map((item) => item.name)).toContain("Mitra Baru");
    expect(data.issues.join(" ")).toContain("ditambahkan otomatis");
    expect(data.issues.join(" ")).toContain("tercatat dua kali");
    expect(
      data.reports.find((report) => report.program_id === "NEW-1")?.cumulative_beneficiaries,
    ).toBe(30);
  });

  it("reports a missing column instead of guessing", () => {
    const tabs = clone();
    tabs["Laporan Bulanan"]![0] = tabs["Laporan Bulanan"]![0]!.map((cell) =>
      cell === "Status" ? "Keterangan" : cell,
    );
    const data = parseSheetTabs(tabs);
    expect(data.reports).toHaveLength(0);
    expect(data.issues[0]).toContain('kolom "Status"');
  });

  it("reads numbers and dates typed as text", () => {
    expect(toNumber("1.200")).toBe(1200);
    expect(toNumber("1,5")).toBe(1.5);
    expect(toNumber(" ")).toBeNull();
    expect(toIsoDate("28/09/2026")).toBe("2026-09-28");
    expect(toIsoDate("2026-09-28")).toBe("2026-09-28");
    expect(toIsoDate(46293)).toBe("2026-09-28");
    expect(toIsoDate("31/02/2026")).toBeNull();
  });
});

describe("Google access", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

  it("reads settings from environment variables", () => {
    expect(sheetConfigFromEnv({})).toBeNull();
    const config = sheetConfigFromEnv({
      GOOGLE_SHEET_ID: "https://docs.google.com/spreadsheets/d/abc_DEF-123/edit#gid=0",
      GOOGLE_CLIENT_EMAIL: "dash@project.iam.gserviceaccount.com",
      GOOGLE_PRIVATE_KEY: pem.replace(/\n/g, "\\n"),
    });
    expect(config?.spreadsheetId).toBe("abc_DEF-123");
    expect(config?.privateKey).toBe(pem);
    expect(extractSpreadsheetId("plain-id")).toBe("plain-id");
  });

  it("signs in with the service account and reads every tab", async () => {
    const calls: string[] = [];
    const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push(url);
      if (url.startsWith("https://oauth2.googleapis.com/token")) {
        const assertion = new URLSearchParams(String(init?.body)).get("assertion") ?? "";
        const [header, claims, signature] = assertion.split(".");
        const verifier = createVerify("RSA-SHA256");
        verifier.update(`${header}.${claims}`);
        expect(verifier.verify(publicKey, Buffer.from(signature!, "base64url"))).toBe(true);
        const payload = JSON.parse(Buffer.from(claims!, "base64url").toString()) as Record<
          string,
          unknown
        >;
        expect(payload["iss"]).toBe("dash@project.iam.gserviceaccount.com");
        expect(payload["scope"]).toContain("spreadsheets.readonly");
        return Response.json({ access_token: "token-1" });
      }
      expect((init?.headers as Record<string, string>)["Authorization"]).toBe("Bearer token-1");
      return Response.json({
        valueRanges: ["Program", "Mitra", "Laporan Bulanan", "Indikator"].map((tab) => ({
          values: template[tab],
        })),
      });
    }) as typeof fetch;

    const tabs = await fetchSheetTabs(
      {
        spreadsheetId: "sheet-1",
        clientEmail: "dash@project.iam.gserviceaccount.com",
        privateKey: pem,
      },
      fetcher,
    );
    expect(calls[1]).toContain("/spreadsheets/sheet-1/values:batchGet");
    expect(calls[1]).toContain("valueRenderOption=UNFORMATTED_VALUE");
    expect(new URL(calls[1]!).searchParams.getAll("ranges")).toEqual([
      "'Program'",
      "'Mitra'",
      "'Laporan Bulanan'",
      "'Indikator'",
    ]);
    expect(parseSheetTabs(tabs).programs).toHaveLength(8);
  });

  it("explains a refused spreadsheet", async () => {
    const fetcher = (async (input: RequestInfo | URL) =>
      String(input).includes("oauth2")
        ? Response.json({ access_token: "t" })
        : new Response("", { status: 403 })) as typeof fetch;
    await expect(
      fetchSheetTabs({ spreadsheetId: "s", clientEmail: "e", privateKey: pem }, fetcher),
    ).rejects.toThrow("(403)");
  });
});
