import { useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { useCopy } from "@/lib/ui-copy";

export function WorkspacePending() {
  const { c } = useCopy();
  return (
    <div
      role="status"
      className="flex min-h-screen items-center justify-center p-8 text-sm text-muted-foreground"
    >
      {c("loading")}
    </div>
  );
}

export function WorkspaceError({ reset }: ErrorComponentProps) {
  const { c } = useCopy();
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <p role="alert" className="text-sm text-danger-strong">
        {c("loadError")}
      </p>
      <button
        type="button"
        onClick={() => {
          reset();
          void router.invalidate();
        }}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        {c("retry")}
      </button>
    </div>
  );
}
