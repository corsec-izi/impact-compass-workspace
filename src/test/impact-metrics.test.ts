import { describe, expect, it } from "vitest";
import {
  calculateAchievement,
  getLatestVerifiedByProgram,
  requiresDecisionReason,
  summarizeAnonymizedServices,
  sumVerifiedServices,
} from "@/lib/impact-metrics";

describe("impact metric rules", () => {
  it("counts one person once while preserving three service interactions", () => {
    expect(
      summarizeAnonymizedServices([
        { anonymized_identity_key: "person-key-00000001", quantity: 1 },
        { anonymized_identity_key: "person-key-00000001", quantity: 1 },
        { anonymized_identity_key: "person-key-00000001", quantity: 1 },
      ]),
    ).toEqual({ reportedPeople: 1, totalServices: 3 });
  });

  it("uses the latest verified cumulative report once per program", () => {
    const latest = getLatestVerifiedByProgram(
      [
        { program_id: "a", report_year: 2026, report_month: 1, status: "verified", reported_beneficiaries: 5, cumulative_beneficiaries: 5, services_delivered: 6 },
        { program_id: "a", report_year: 2026, report_month: 2, status: "verified", reported_beneficiaries: 3, cumulative_beneficiaries: 8, services_delivered: 4 },
        { program_id: "b", report_year: 2026, report_month: 2, status: "under_review", reported_beneficiaries: 9, cumulative_beneficiaries: 9, services_delivered: 12 },
      ],
      2026,
      2,
    );
    expect(latest).toHaveLength(1);
    expect(latest[0]?.cumulative_beneficiaries).toBe(8);
  });

  it("excludes unverified reports from delivered service totals", () => {
    expect(
      sumVerifiedServices(
        [
          { program_id: "a", report_year: 2026, report_month: 5, status: "verified", reported_beneficiaries: 2, cumulative_beneficiaries: 5, services_delivered: 7 },
          { program_id: "a", report_year: 2026, report_month: 5, status: "under_review", reported_beneficiaries: 8, cumulative_beneficiaries: 13, services_delivered: 19 },
        ],
        2026,
        5,
      ),
    ).toBe(7);
  });

  it("leaves missing targets unavailable and does not cap achievement above 100 percent", () => {
    expect(calculateAchievement(150, 100)).toBe(150);
    expect(calculateAchievement(20, 0)).toBeNull();
  });

  it("requires a reason for revision requests and rejections", () => {
    expect(requiresDecisionReason("revision_required", " ")).toBe(true);
    expect(requiresDecisionReason("rejected", "Missing supporting evidence")).toBe(false);
  });
});