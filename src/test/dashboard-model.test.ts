import { describe, expect, it } from "vitest";
import {
  buildDashboard,
  latestReportedMonth,
  percentChange,
  publishedArticles,
  safeHttpUrl,
} from "@/lib/dashboard-model";
import type { MediaArticle, Program, Report } from "@/lib/dashboard-model";

function program(id: string, overrides: Partial<Program> = {}): Program {
  return {
    program_id: id,
    program_code: id,
    name: `Program ${id}`,
    pillar_id: "education",
    partner_organization_id: "org-1",
    province: "Jawa Barat",
    city: "Bandung",
    status: "active",
    progress_percentage: 70,
    target_beneficiaries: 100,
    ...overrides,
  } as Program;
}

function report(
  id: string,
  month: number,
  status: string,
  cumulative: number,
  services: number,
): Report {
  return {
    report_id: `${id}-${month}`,
    program_id: id,
    report_year: 2026,
    report_month: month,
    status,
    reported_beneficiaries: services,
    cumulative_beneficiaries: cumulative,
    services_delivered: services,
    verified_at: status === "verified" ? `2026-0${month}-28T00:00:00Z` : null,
  } as Report;
}

const data = {
  organizations: [{ organization_id: "org-1", name: "Mitra Satu" }],
  pillars: [{ pillar_id: "education", label: "Education" }],
  programs: [
    program("a"),
    program("b", { status: "under_review", progress_percentage: 32, province: "DKI Jakarta" }),
    program("c", { status: "draft" }),
  ],
  reports: [
    report("a", 1, "verified", 10, 12),
    report("a", 2, "verified", 25, 15),
    report("a", 3, "submitted", 90, 65),
    report("b", 2, "verified", 5, 5),
    report("b", 3, "draft", 50, 45),
    report("c", 2, "verified", 99, 99),
  ],
} as unknown as Parameters<typeof buildDashboard>[0];

describe("dashboard model", () => {
  const dashboard = buildDashboard(data, { year: 2026, month: 3 });

  it("counts only verified results from published programs", () => {
    expect(dashboard.totals.reach).toBe(30);
    expect(dashboard.totals.services).toBe(32);
    expect(dashboard.totals.programs).toBe(2);
    expect(dashboard.pillars[0]).toMatchObject({ reach: 30, target: 200, achievement: 15 });
  });

  it("compares the last two verified months", () => {
    expect(dashboard.verifiedMonth).toBe(2);
    expect(dashboard.change.reach).toBeCloseTo(200);
    expect(dashboard.updatedAt).toBe("2026-02-28T00:00:00Z");
  });

  it("flags low progress programs and unreviewed or missing reports", () => {
    expect(dashboard.attention.programs.map((item) => item.program.program_id)).toEqual(["b"]);
    expect(dashboard.attention.awaiting).toBe(1);
    expect(dashboard.attention.missing).toBe(0);
  });

  it("groups provinces and highlights one program per pillar", () => {
    expect(dashboard.provinces.map((item) => [item.name, item.reach])).toEqual([
      ["Jawa Barat", 25],
      ["DKI Jakarta", 5],
    ]);
    expect(dashboard.spotlights).toHaveLength(1);
    expect(dashboard.spotlights[0]?.program.program_id).toBe("a");
  });

  it("narrows every figure to the selected month", () => {
    const january = buildDashboard(data, { year: 2026, month: 1 });
    expect(january.totals.reach).toBe(10);
    expect(january.change.reach).toBeNull();
    expect(latestReportedMonth(data.reports, 2026)).toBe(3);
  });

  it("drops rejected or duplicate articles and unsafe links", () => {
    const article = (id: string, extra: Partial<MediaArticle>) =>
      ({
        article_id: id,
        published_at: "2026-01-01",
        relevance_status: "verified",
        duplicate_of: null,
        ...extra,
      }) as MediaArticle;
    const visible = publishedArticles([
      article("1", {}),
      article("2", { relevance_status: "rejected" }),
      article("3", { duplicate_of: "1" }),
    ]);
    expect(visible.map((item) => item.article_id)).toEqual(["1"]);
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("https://example.org/a")).toBe("https://example.org/a");
    expect(percentChange(5, 0)).toBeNull();
  });
});
