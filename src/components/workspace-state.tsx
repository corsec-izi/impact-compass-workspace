import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

type WorkspaceState = {
  /** null means "follow the data": the latest year and reported month. */
  year: number | null;
  month: number | null;
  setYear: (year: number) => void;
  setMonth: (month: number) => void;
};

const WorkspaceStateContext = createContext<WorkspaceState | null>(null);

/** Lives above the routes so the chosen period survives navigation. */
export function WorkspaceStateProvider({ children }: { children: ReactNode }) {
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const value = useMemo(() => ({ year, month, setYear, setMonth }), [year, month]);
  return <WorkspaceStateContext.Provider value={value}>{children}</WorkspaceStateContext.Provider>;
}

export function useWorkspaceState() {
  const value = useContext(WorkspaceStateContext);
  if (!value) throw new Error("useWorkspaceState must be used inside WorkspaceStateProvider");
  return value;
}
