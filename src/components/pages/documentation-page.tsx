import { Link } from "@tanstack/react-router";
import { FileText, FolderOpen } from "lucide-react";
import { EmptyState, Panel } from "@/components/dashboard/primitives";
import { useDashboard } from "@/hooks/use-dashboard";
import { useCopy } from "@/lib/ui-copy";

export function DocumentationPage() {
  const { data } = useDashboard();
  const { c, format } = useCopy();
  const programs = new Map(data.programs.map((item) => [item.program_id, item.name]));
  const documents = data.documents.filter((item) => item.approved_for_publication);

  if (!documents.length) {
    return (
      <EmptyState
        icon={FolderOpen}
        title={c("documentationEmptyTitle")}
        text={c("documentationEmptyText")}
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {documents.map((item) => (
        <li key={item.document_id} className="min-w-0">
          <Panel className="flex h-full gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="break-words text-sm font-bold">{item.file_name}</h2>
              <p className="text-xs capitalize text-muted-foreground">
                {item.document_type.replaceAll("_", " ")}
              </p>
              {programs.has(item.program_id) && (
                <Link
                  to="/programs/$programId"
                  params={{ programId: item.program_id }}
                  className="mt-1 block text-xs font-semibold text-primary hover:underline"
                >
                  {programs.get(item.program_id)}
                </Link>
              )}
              <p className="mt-1 text-[11px] text-muted-foreground">
                {format.date(item.created_at)}
              </p>
            </div>
          </Panel>
        </li>
      ))}
    </ul>
  );
}
