import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useState, type FormEvent } from "react";

import { ROAD_LOCATIONS } from "@/lib/flood-data";
import { dateAndTime, type Report, type ReportStatus } from "@/lib/reports";
import { updateReport } from "@/lib/reports-data";

import { areaFigures, ReportPhoto, RiskBadge, StatusBadge } from "./dashboard-parts";

const ReportMap = lazy(() => import("./ReportMap"));

export const officialButton =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-authority px-4 py-2 text-center text-sm font-bold text-authority-foreground transition-colors hover:bg-authority/90 disabled:opacity-60";
export const officialButtonOutline =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border-2 border-authority bg-background px-4 py-2 text-center text-sm font-bold text-authority transition-colors hover:bg-secondary disabled:opacity-60";
export const officialInput =
  "block min-h-11 w-full rounded-md border-2 border-input bg-background px-3 py-2 text-base text-foreground focus:border-authority focus:outline-hidden focus:ring-3 focus:ring-ring/40";
export const officialLabel = "mb-1.5 block text-sm font-bold text-foreground";
export const officialHeading =
  "border-l-4 border-authority pl-3 font-display text-xl font-bold text-foreground";

/** Map of the reports, with the ones that have no map position listed underneath. */
export function ReportMapPanel({ reports }: { reports: readonly Report[] }) {
  const unplaced = [...new Set(reports.map((r) => r.area).filter((area) => !ROAD_LOCATIONS[area]))];
  return (
    <div>
      <Suspense
        fallback={
          <div className="flex h-80 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
            Loading map...
          </div>
        }
      >
        <ReportMap reports={reports} />
      </Suspense>
      {unplaced.length > 0 && (
        <p className="mt-3 text-sm wrap-break-word text-muted-foreground">
          <span className="font-bold text-foreground">Not on the map yet:</span>{" "}
          {unplaced.join(", ")}. See the list view for these reports.
        </p>
      )}
    </div>
  );
}

/** One report with who sent it and the authority actions. Only authority pages use this. */
export function AuthorityReportCard({ report }: { report: Report }) {
  const queryClient = useQueryClient();
  const [assigning, setAssigning] = useState(false);
  const [team, setTeam] = useState(report.assignedTeam ?? "");
  const figures = areaFigures(report.area);

  const change = useMutation({
    mutationFn: (patch: { status?: ReportStatus; assigned_team?: string | null }) =>
      updateReport(report.id, patch),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["all-reports"] }),
        queryClient.invalidateQueries({ queryKey: ["report-counts"] }),
      ]),
  });

  const assign = (e: FormEvent) => {
    e.preventDefault();
    change.mutate(
      { assigned_team: team.trim() || null },
      { onSuccess: () => setAssigning(false) },
    );
  };

  return (
    <li className="rounded-md border border-border bg-card p-4 shadow-card">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <ReportPhoto src={report.photo} area={report.area} className="size-24 sm:size-28" />
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold wrap-break-word text-foreground">
            {report.area}
          </h3>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <RiskBadge area={report.area} />
            <StatusBadge status={report.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {figures.blocked} · {figures.rain} · {figures.floods} · {figures.posts}
          </p>
        </div>
      </div>

      {report.description && (
        <p className="mt-3 text-base wrap-break-word text-foreground">{report.description}</p>
      )}
      <dl className="mt-3 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="font-bold text-muted-foreground">Reported by</dt>
          <dd className="wrap-break-word text-foreground">
            {report.reporter ? (
              <>
                {report.reporter.name || "No name given"}
                <br />
                <a href={`mailto:${report.reporter.email}`} className="text-authority underline">
                  {report.reporter.email}
                </a>
              </>
            ) : (
              "Sample report (no resident)"
            )}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-bold text-muted-foreground">Sent</dt>
          <dd className="text-foreground">{dateAndTime(report.createdAt)}</dd>
          <dt className="mt-1 font-bold text-muted-foreground">Cleanup team</dt>
          <dd className="wrap-break-word text-foreground">
            {report.assignedTeam ?? "Not assigned"}
          </dd>
        </div>
      </dl>

      {assigning ? (
        <form onSubmit={assign} className="mt-4 rounded-md bg-secondary p-3">
          <label htmlFor={`team-${report.id}`} className={officialLabel}>
            Cleanup team name
          </label>
          <input
            id={`team-${report.id}`}
            value={team}
            maxLength={80}
            onChange={(e) => setTeam(e.target.value)}
            placeholder="e.g. Team A - Calabar South"
            className={officialInput}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="submit" disabled={change.isPending} className={officialButton}>
              Save Team
            </button>
            <button
              type="button"
              onClick={() => setAssigning(false)}
              className={officialButtonOutline}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {report.status === "Pending" && (
            <button
              type="button"
              disabled={change.isPending}
              onClick={() => change.mutate({ status: "Verified" })}
              className={officialButtonOutline}
            >
              Mark as Verified
            </button>
          )}
          {report.status !== "Cleared" && (
            <button
              type="button"
              disabled={change.isPending}
              onClick={() => change.mutate({ status: "Cleared" })}
              className={officialButton}
            >
              Mark as Cleared
            </button>
          )}
          <button
            type="button"
            onClick={() => setAssigning(true)}
            className={officialButtonOutline}
          >
            Assign Cleanup Team
          </button>
          <Link
            to="/authority/alerts"
            search={{ area: report.area }}
            className={officialButtonOutline}
          >
            Send Flood Alert to Area
          </Link>
        </div>
      )}
      {change.isError && (
        <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
          That did not save. Please try again.
        </p>
      )}
    </li>
  );
}
