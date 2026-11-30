import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { impactDataQueryOptions } from "@/lib/impact-data";

export function useImpactWorkspaceData() {
  const demo = useSuspenseQuery(impactDataQueryOptions()).data;
  const { user, roles } = useAuth();
  const hasAccess = Boolean(user && roles.length > 0);

  const liveQuery = useQuery({
    queryKey: ["impact-data", "live", user?.id],
    enabled: hasAccess,
    queryFn: async () => {
      const [organizations, programs, pillars, indicators, reports, documents, mediaArticles, mediaSyncLogs] =
        await Promise.all([
          supabase.from("organizations").select("*").eq("is_demo", false).order("name"),
          supabase.from("programs").select("*").eq("is_demo", false).is("deleted_at", null).order("name"),
          supabase.from("pillars").select("*").order("display_order"),
          supabase.from("program_indicators").select("*").eq("is_demo", false).order("name"),
          supabase.from("monthly_reports").select("*").eq("is_demo", false).order("report_year").order("report_month"),
          supabase.from("documents").select("*").eq("is_demo", false).order("created_at", { ascending: false }),
          supabase.from("media_articles").select("*").order("published_at", { ascending: false }),
          supabase.from("media_sync_logs").select("*").order("started_at", { ascending: false }).limit(10),
        ]);
      const firstError = organizations.error ?? programs.error ?? pillars.error ?? indicators.error ?? reports.error ?? documents.error ?? mediaArticles.error ?? mediaSyncLogs.error;
      if (firstError) throw firstError;
      return {
        organizations: organizations.data ?? [],
        programs: programs.data ?? [],
        pillars: pillars.data ?? [],
        indicators: indicators.data ?? [],
        reports: reports.data ?? [],
        documents: documents.data ?? [],
        mediaArticles: mediaArticles.data ?? [],
        mediaSyncLogs: mediaSyncLogs.data ?? [],
      };
    },
  });

  if (!hasAccess) return { data: demo, isDemo: true, isLiveLoading: false };
  if (!liveQuery.data) return { data: demo, isDemo: true, isLiveLoading: liveQuery.isLoading };
  return { data: liveQuery.data, isDemo: false, isLiveLoading: false };
}