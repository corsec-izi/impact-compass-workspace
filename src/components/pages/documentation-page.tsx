import { Link } from "@tanstack/react-router";
import { FolderOpen, Info } from "lucide-react";
import { EmptyState, Panel } from "@/components/dashboard/primitives";
import { PhotoGrid } from "@/components/dashboard/photo-grid";
import { useDashboard } from "@/hooks/use-dashboard";
import { useCopy } from "@/lib/ui-copy";

export function DocumentationPage() {
  const { data } = useDashboard();
  const { c } = useCopy();
  const fromSheet = data.source === "sheet";
  const documents = data.documents.filter((item) => item.approved_for_publication);
  const groups = data.programs
    .map((program) => ({
      program,
      photos: documents.filter((item) => item.program_id === program.program_id),
    }))
    .filter((group) => group.photos.length > 0);

  const hint = fromSheet && (
    <p className="flex items-start gap-2 rounded-xl bg-accent px-3 py-2.5 text-xs leading-5 text-accent-foreground">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {c("documentationHow")}
    </p>
  );

  if (!groups.length) {
    return (
      <div className="space-y-4">
        {hint}
        <EmptyState
          icon={FolderOpen}
          title={fromSheet ? c("documentationEmptySheet") : c("documentationEmptyTitle")}
          text={fromSheet ? c("documentationHow") : c("documentationEmptyText")}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {hint}
      {groups.map(({ program, photos }) => (
        <Panel key={program.program_id}>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-bold">
              <Link
                to="/programs/$programId"
                params={{ programId: program.program_id }}
                className="hover:text-primary hover:underline"
              >
                {program.name}
              </Link>
            </h2>
            <span className="text-xs text-muted-foreground">
              {c("photoCount", { count: photos.length })}
            </span>
          </div>
          <PhotoGrid photos={photos} />
        </Panel>
      ))}
    </div>
  );
}
