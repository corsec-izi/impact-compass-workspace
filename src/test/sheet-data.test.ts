import { generateKeyPairSync, createVerify } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildDashboard } from "@/lib/dashboard-model";
import { extractSpreadsheetId, fetchSheetTabs, sheetConfigFromEnv } from "@/lib/google-sheets";
import { parseSheetTabs, toMonth, toNumber } from "@/lib/sheet-data";
import type { SheetTabs } from "@/lib/sheet-data";
import fixture from "./fixtures/master-sheet.json";

const template = fixture as SheetTabs;
const clone = (): SheetTabs => JSON.parse(JSON.stringify(template)) as SheetTabs;

describe("master spreadsheet", () => {
  it("turns the template into dashboard totals", () => {
    const data = parseSheetTabs(template);
    expect(data.issues).toEqual([]);
    expect(data.source).toBe("sheet");
    expect(data.programs).toHaveLength(8);
    expect(data.organizations).toHaveLength(5);
    expect(data.reports.every((report) => report.status === "verified")).toBe(true);

    const dashboard = buildDashboard(data, { year: 2026, month: 11 });
    expect(dashboard.totals).toMatchObject({
      reach: 9340,
      services: 17470,
      active: 6,
      underReview: 0,
      completed: 2,
      partners: 5,
      provinces: 5,
    });
    expect(dashboard.verifiedMonth).toBe(11);
    expect(dashboard.attention).toEqual({ programs: [], awaiting: 0, missing: 0 });
    expect(dashboard.pillars.map((pillar) => [pillar.reach, pillar.target])).toEqual([
      [1578, 2100],
      [3730, 4600],
      [630, 840],
      [1202, 1600],
      [2200, 2200],
    ]);
  });

  it("adds up new beneficiaries month by month", () => {
    const data = parseSheetTabs(template);
    const scholarship = data.reports.filter(
      (report) => report.program_id === "Beasiswa Langkah Cendekia",
    );
    expect(scholarship.map((report) => report.cumulative_beneficiaries).slice(0, 3)).toEqual([
      82, 164, 246,
    ]);
    expect(buildDashboard(data, { year: 2026, month: 3 }).totals.reach).toBeGreaterThan(0);
    expect(data.programs[0]?.progress_percentage).toBe(75);
  });

  it("finds columns by header, so their order can change", () => {
    const tabs = clone();
    const width = tabs["Laporan Bulanan"]![0]!.length;
    tabs["Laporan Bulanan"] = tabs["Laporan Bulanan"]!.map((row) =>
      Array.from({ length: width }, (_, index) => row[index] ?? "").reverse(),
    );
    expect(buildDashboard(parseSheetTabs(tabs), { year: 2026, month: 11 }).totals.reach).toBe(9340);
  });

  it("skips rows it cannot use and says why in plain words", () => {
    const tabs = clone();
    tabs["Program"]!.push(["Program Baru", "", "Mitra Baru", "Bali", "Denpasar", 10, "Berjalan"]);
    tabs["Laporan Bulanan"]!.push([2026, "Januari", "Tidak Ada", 5, 5]);
    tabs["Laporan Bulanan"]!.push([2026, "", "Klinik Sehat Bergerak", 5, 5]);
    tabs["Laporan Bulanan"]!.push([2026, "Desember", "Klinik Sehat Bergerak", "", ""]);
    const data = parseSheetTabs(tabs);
    expect(data.programs).toHaveLength(8);
    expect(data.issues).toEqual([
      "Program baris 10: Pilar belum dipilih, baris dilewati.",
      'Laporan Bulanan baris 86: program "Tidak Ada" tidak ada di lembar Program, baris dilewati.',
      "Laporan Bulanan baris 87: Bulan belum dipilih, baris dilewati.",
      "Laporan Bulanan baris 88: angka penerima manfaat dan layanan masih kosong, baris dilewati.",
    ]);
    expect(buildDashboard(data, { year: 2026, month: 11 }).totals.reach).toBe(9340);
  });

  it("adds up two rows for the same program and month, and flags it", () => {
    const tabs = clone();
    tabs["Laporan Bulanan"]!.push([2026, "November", "Klinik Sehat Bergerak", 10, 20, "susulan"]);
    const data = parseSheetTabs(tabs);
    expect(data.issues[0]).toContain("angkanya dijumlahkan");
    const november = data.reports.find(
      (report) => report.program_id === "Klinik Sehat Bergerak" && report.report_month === 11,
    );
    expect(november).toMatchObject({ reported_beneficiaries: 249, services_delivered: 498 });
  });

  it("flags paused programs and months with no report", () => {
    const tabs = clone();
    tabs["Program"]![1]![6] = "Ditunda";
    tabs["Laporan Bulanan"] = tabs["Laporan Bulanan"]!.filter(
      (row) => !(row[1] === "November" && row[2] === "Klinik Sehat Bergerak"),
    );
    const dashboard = buildDashboard(parseSheetTabs(tabs), { year: 2026, month: 11 });
    expect(dashboard.attention.programs.map((item) => item.program.name)).toEqual([
      "Beasiswa Langkah Cendekia",
    ]);
    expect(dashboard.attention.missing).toBe(1);
  });

  it("reports a missing column instead of guessing", () => {
    const tabs = clone();
    tabs["Laporan Bulanan"]![0] = tabs["Laporan Bulanan"]![0]!.map((cell) =>
      cell === "Jumlah Layanan" ? "Layanan" : cell,
    );
    const data = parseSheetTabs(tabs);
    expect(data.reports).toHaveLength(0);
    expect(data.issues[0]).toContain('kolom "Jumlah Layanan"');
  });

  it("reads numbers and months typed in different ways", () => {
    expect(toNumber("1.200")).toBe(1200);
    expect(toNumber("1,5")).toBe(1.5);
    expect(toNumber(" ")).toBeNull();
    expect(toMonth("Januari")).toBe(1);
    expect(toMonth(" agustus ")).toBe(8);
    expect(toMonth("Okt")).toBe(10);
    expect(toMonth(12)).toBe(12);
    expect(toMonth(13)).toBeNull();
    expect(toMonth("Maretan")).toBeNull();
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
        valueRanges: ["Program", "Laporan Bulanan"].map((tab) => ({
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
      "'Laporan Bulanan'",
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
