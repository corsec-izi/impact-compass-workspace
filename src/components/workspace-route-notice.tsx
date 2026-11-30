import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type WorkspaceRouteNoticeProps = {
  title: string;
  description: string;
};

export function WorkspaceRouteNotice({ title, description }: WorkspaceRouteNoticeProps) {
  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground md:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <Button asChild variant="ghost" className="-ml-3">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Management Overview
          </Link>
        </Button>
        <section className="space-y-3 border-y border-border py-8">
          <p className="text-xs font-semibold uppercase text-success">ULZ Impact Dashboard</p>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
          <p className="pt-3 text-sm font-medium">This section is not available in the current preview.</p>
        </section>
      </div>
    </main>
  );
}