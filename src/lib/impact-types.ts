import type { Database } from "@/integrations/supabase/types";

type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

/** Everything the dashboard reads, whichever source it came from. */
export type ImpactData = {
  organizations: Row<"organizations">[];
  programs: Row<"programs">[];
  pillars: Row<"pillars">[];
  indicators: Row<"program_indicators">[];
  reports: Row<"monthly_reports">[];
  documents: Row<"documents">[];
  mediaArticles: Row<"media_articles">[];
  mediaSyncLogs: Row<"media_sync_logs">[];
  /** "sheet" when the figures come from the master spreadsheet. */
  source: "sheet" | "database";
  /** Spreadsheet rows that were skipped or corrected, in plain language. */
  issues: string[];
};
