import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { MyReport } from "@/lib/demo-reports";

interface SubmittedReports {
  /** Reports sent from the report page in this visit, newest first. */
  reports: MyReport[];
  /** Reports marked as cleared on the Authority Dashboard in this visit. */
  clearedIds: string[];
  addReport: (area: string, photo: string) => void;
  markCleared: (id: string) => void;
}

const SubmittedReportsContext = createContext<SubmittedReports | null>(null);

/** Keeps this visit's reports on screen across pages. Nothing is saved: a refresh clears them. */
export function SubmittedReportsProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<MyReport[]>([]);
  const [clearedIds, setClearedIds] = useState<string[]>([]);

  const value = useMemo<SubmittedReports>(
    () => ({
      reports,
      clearedIds,
      addReport: (area, photo) =>
        setReports((list) => [
          {
            id: `s-${Date.now()}-${list.length}`,
            area,
            photo,
            status: "Pending",
            date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          },
          ...list,
        ]),
      markCleared: (id) => setClearedIds((ids) => (ids.includes(id) ? ids : [...ids, id])),
    }),
    [reports, clearedIds],
  );

  return (
    <SubmittedReportsContext.Provider value={value}>{children}</SubmittedReportsContext.Provider>
  );
}

export function useSubmittedReports(): SubmittedReports {
  const value = useContext(SubmittedReportsContext);
  if (!value) throw new Error("useSubmittedReports needs SubmittedReportsProvider");
  return value;
}
