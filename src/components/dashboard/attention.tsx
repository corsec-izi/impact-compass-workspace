import { Link } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { MoreLink, Panel, PanelHeader } from "@/components/dashboard/primitives";
import type { Dashboard } from "@/lib/dashboard-model";
import { useCopy } from "@/lib/ui-copy";
import { cn } from "@/lib/utils";

type AttentionItem = {
  key: string;
  title: string;
  note: string;
  badge: string;
  severity: "high" | "medium";
  programId?: string;
};

export function useAttentionItems(dashboard: Dashboard): AttentionItem[] {
  const { c } = useCopy();
  const { programs, awaiting, missing } = dashboard.attention;
  return [
    ...programs.map((summary) => ({
      key: summary.program.program_id,
      title: summary.program.name,
      note: c("progressNote", { value: summary.progress }),
      badge: `${summary.progress}%`,
      severity: "high" as const,
      programId: summary.program.program_id,
    })),
    ...(awaiting
      ? [
          {
            key: "awaiting",
            title: c("awaitingTitle"),
            note: c("awaitingNote", { count: awaiting }),
            badge: String(awaiting),
            severity: "high" as const,
          },
        ]
      : []),
    ...(missing
      ? [
          {
            key: "missing",
            title: c("missingTitle"),
            note: c("missingNote", { count: missing }),
            badge: String(missing),
            severity: "medium" as const,
          },
        ]
      : []),
  ];
}

export function AttentionRow({
  item,
  onNavigate,
}: {
  item: AttentionItem;
  onNavigate?: () => void;
}) {
  const className =
    "flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-muted/60";
  const content = (
    <>
      <span
        className={cn(
          "h-2.5 w-2.5 shrink-0 rounded-full",
          item.severity === "high" ? "bg-attention" : "bg-warning",
        )}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-5">{item.title}</span>
        <span className="block text-xs text-muted-foreground">{item.note}</span>
      </span>
      <span className="rounded-lg bg-warning/18 px-2.5 py-1 text-xs font-bold tabular-nums text-warning-strong">
        {item.badge}
      </span>
    </>
  );
  return item.programId ? (
    <Link
      to="/programs/$programId"
      params={{ programId: item.programId }}
      className={className}
      onClick={onNavigate}
    >
      {content}
    </Link>
  ) : (
    <Link to="/monitoring" className={className} onClick={onNavigate}>
      {content}
    </Link>
  );
}

export function AttentionPanel({ dashboard }: { dashboard: Dashboard }) {
  const { c } = useCopy();
  const items = useAttentionItems(dashboard);
  return (
    <Panel>
      <PanelHeader
        title={c("attentionTitle")}
        icon={TriangleAlert}
        iconClassName="text-attention"
        action={<MoreLink to="/monitoring">{c("seeAll")}</MoreLink>}
      />
      {items.length ? (
        <ul className="space-y-2.5">
          {items.slice(0, 4).map((item) => (
            <li key={item.key}>
              <AttentionRow item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">{c("attentionEmpty")}</p>
      )}
    </Panel>
  );
}
