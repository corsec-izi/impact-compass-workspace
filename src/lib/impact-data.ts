import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { fetchSheetTabs, sheetConfigFromEnv } from "@/lib/google-sheets";
import type { ImpactData } from "@/lib/impact-types";
import { parseSheetTabs } from "@/lib/sheet-data";

export type { ImpactData };

/** How long one read of the spreadsheet is reused before reading it again. */
const SHEET_CACHE_MS = 5 * 60 * 1000;
let sheetCache: { at: number; data: ImpactData } | null = null;

async function loadSheetData(): Promise<ImpactData | null> {
  const config = sheetConfigFromEnv(process.env);
  if (!config) return null;
  if (sheetCache && Date.now() - sheetCache.at < SHEET_CACHE_MS) return sheetCache.data;
  try {
    const data = parseSheetTabs(await fetchSheetTabs(config));
    sheetCache = { at: Date.now(), data };
    return data;
  } catch (error) {
    console.error("[impact-data] spreadsheet read failed", error);
    // Keep showing the last good read rather than an error page.
    if (sheetCache) return sheetCache.data;
    throw new Error("Impact data is temporarily unavailable.");
  }
}

export const loadDemoImpactData = createServerFn({ method: "GET" }).handler(
  async (): Promise<ImpactData> => {
    const fromSheet = await loadSheetData();
    if (fromSheet) return fromSheet;

    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Impact data is temporarily unavailable.");

    const requestFetch: typeof fetch = (input, init) => {
      const headers = new Headers(input instanceof Request ? input.headers : undefined);
      if (init?.headers)
        new Headers(init.headers).forEach((value, name) => headers.set(name, value));
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
        headers.delete("Authorization");
      }
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    };

    const database = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: { fetch: requestFetch },
    });

    const [organizations, programs, pillars, indicators, reports, documents] = await Promise.all([
      database.from("organizations").select("*").eq("is_demo", true).order("name"),
      database
        .from("programs")
        .select("*")
        .eq("is_demo", true)
        .is("deleted_at", null)
        .order("name"),
      database.from("pillars").select("*").order("display_order"),
      database.from("program_indicators").select("*").eq("is_demo", true).order("name"),
      database
        .from("monthly_reports")
        .select("*")
        .eq("is_demo", true)
        .order("report_year")
        .order("report_month"),
      database
        .from("documents")
        .select("*")
        .eq("is_demo", true)
        .eq("approved_for_publication", true),
    ]);

    const firstError =
      organizations.error ??
      programs.error ??
      pillars.error ??
      indicators.error ??
      reports.error ??
      documents.error;
    if (firstError) throw new Error("Impact data is temporarily unavailable.");

    return {
      organizations: organizations.data ?? [],
      programs: programs.data ?? [],
      pillars: pillars.data ?? [],
      indicators: indicators.data ?? [],
      reports: reports.data ?? [],
      documents: documents.data ?? [],
      mediaArticles: [],
      mediaSyncLogs: [],
      source: "database",
      issues: [],
    };
  },
);

export const impactDataQueryOptions = () =>
  queryOptions({
    queryKey: ["impact-data", "demo"],
    queryFn: () => loadDemoImpactData(),
    staleTime: 30_000,
  });
