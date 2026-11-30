import { useState } from "react";
import { Search, SearchX } from "lucide-react";
import { EmptyState } from "@/components/dashboard/primitives";
import { ProgramCard } from "@/components/dashboard/program-card";
import { translatePillarName, useLanguage } from "@/components/language-provider";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDashboard } from "@/hooks/use-dashboard";
import { statusMessageKeys } from "@/lib/status";
import { useCopy } from "@/lib/ui-copy";
import { cn } from "@/lib/utils";

export function ProgramsPage({
  pillar,
  onPillarChange,
}: {
  pillar: string | undefined;
  onPillarChange: (pillar: string | undefined) => void;
}) {
  const { data, dashboard } = useDashboard();
  const { c, locale } = useCopy();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const partnerName = new Map(data.organizations.map((item) => [item.organization_id, item.name]));
  const pillarLabel = new Map(data.pillars.map((item) => [item.pillar_id, item.label]));
  const statuses = [...new Set(dashboard.summaries.map((item) => item.program.status))];
  const needle = query.trim().toLowerCase();
  const visible = dashboard.summaries.filter(({ program }) => {
    if (pillar && program.pillar_id !== pillar) return false;
    if (status !== "all" && program.status !== status) return false;
    if (!needle) return true;
    return [
      program.name,
      program.program_code,
      program.city,
      program.province,
      partnerName.get(program.partner_organization_id) ?? "",
    ].some((value) => value.toLowerCase().includes(needle));
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={c("search")}
            aria-label={c("search")}
            className="h-11 rounded-xl bg-card pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label={c("status")} className="h-11 rounded-xl bg-card sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{c("allStatuses")}</SelectItem>
            {statuses.map((value) => {
              const key = statusMessageKeys[value];
              return (
                <SelectItem key={value} value={value}>
                  {key ? t(key) : value}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>
      <div role="group" aria-label={c("pillar")} className="flex flex-wrap gap-2">
        {[{ pillar_id: "", label: "" }, ...data.pillars].map((item) => {
          const active = (pillar ?? "") === item.pillar_id;
          return (
            <button
              key={item.pillar_id || "all"}
              type="button"
              aria-pressed={active}
              onClick={() => onPillarChange(item.pillar_id || undefined)}
              className={cn(
                "min-h-9 rounded-full border px-3.5 text-xs font-semibold",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {item.pillar_id ? translatePillarName(item.label, locale) : c("allPillars")}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground" role="status">
        {c("programCount", { count: visible.length })}
      </p>
      {visible.length ? (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((summary) => (
            <li key={summary.program.program_id} className="min-w-0">
              <ProgramCard
                summary={summary}
                pillarLabel={pillarLabel.get(summary.program.pillar_id) ?? ""}
                partner={partnerName.get(summary.program.partner_organization_id) ?? ""}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={SearchX} title={c("noMatches")} />
      )}
    </div>
  );
}
