import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import { useState } from "react";

import {
  areaFigures,
  ReportPhoto,
  RiskBadge,
  StatBox,
  StatusBadge,
} from "@/components/dashboard-parts";
import { bigButton, smallButton } from "@/components/form-styles";
import { useSubmittedReports } from "@/hooks/use-submitted-reports";
import {
  AUTHORITY_REPORTS,
  FILTER_LABEL,
  isReportFilter,
  priorityList,
  REPORT_FILTERS,
  REPORT_TOTALS,
} from "@/lib/demo-reports";
import { areaData, riskLevel } from "@/lib/flood-data";

const title = "Authority Dashboard | FloodGuard AI";
const description =
  "For government officials and community leaders in Calabar: see every blocked drainage report and which ones to clear first.";

export const Route = createFileRoute("/authority")({
  validateSearch: (search: Record<string, unknown>): { filter?: string } => {
    const filter = search["filter"];
    return typeof filter === "string" ? { filter } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthorityPage,
});

const filterLink =
  "inline-flex min-h-11 items-center rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors";

function AuthorityPage() {
  const hydrated = useHydrated();
  const search = Route.useSearch();
  const filter = search.filter && isReportFilter(search.filter) ? search.filter : "all";
  const { reports: submitted, clearedIds, markCleared } = useSubmittedReports();
  const [alertedAreas, setAlertedAreas] = useState<string[] | null>(null);

  const reports = [...submitted, ...AUTHORITY_REPORTS].map((report) =>
    clearedIds.includes(report.id) ? { ...report, status: "Cleared" as const } : report,
  );
  const rows = priorityList(reports, filter);
  const submittedAt = (level: string) =>
    submitted.filter((r) => riskLevel(areaData(r.area).riskPercent) === level).length;
  const sendAlert = () => setAlertedAreas(priorityList(reports, "high").map((r) => r.area));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground">
        Authority Dashboard - Clear Drainages First
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">
        For government officials and community leaders. See all blocked drainage reports and decide
        which to clear first.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatBox label="Total Reports" value={REPORT_TOTALS.total + submitted.length} className="col-span-2 sm:col-span-1" />
        <StatBox label="High Risk" value={REPORT_TOTALS.high + submittedAt("high")} risk="high" />
        <StatBox label="Medium Risk" value={REPORT_TOTALS.medium + submittedAt("medium")} risk="medium" />
        <StatBox label="Low Risk" value={REPORT_TOTALS.low + submittedAt("low")} risk="low" />
        <StatBox label="Cleared" value={REPORT_TOTALS.cleared + clearedIds.length} />
      </dl>

      <div className="mt-6">
        <button
          type="button"
          onClick={sendAlert}
          disabled={!hydrated}
          className={`${bigButton} sm:w-auto`}
        >
          <Megaphone className="size-5 shrink-0" aria-hidden="true" />
          Send Flood Alert to High Risk Areas
        </button>
        {alertedAreas && (
          <p
            role="status"
            className="mt-3 rounded-xl bg-accent p-4 text-base font-semibold text-accent-foreground"
          >
            {alertedAreas.length > 0
              ? `Flood alert sent to ${alertedAreas.join(", ")}.`
              : "There are no high risk areas to alert right now."}
          </p>
        )}
      </div>

      <section aria-labelledby="priority-heading" className="mt-10">
        <h2 id="priority-heading" className="font-display text-2xl font-bold text-foreground">
          Priority List - Clear These First
        </h2>
        <p className="mt-1 text-base text-muted-foreground">Highest flood risk first.</p>

        <nav aria-label="Filter reports" className="mt-4 flex flex-wrap gap-2">
          {REPORT_FILTERS.map((option) => {
            const active = option === filter;
            return (
              <Link
                key={option}
                to="/authority"
                search={option === "all" ? {} : { filter: option }}
                replace
                resetScroll={false}
                aria-current={active ? "true" : undefined}
                className={`${filterLink} ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background text-foreground hover:bg-accent"
                }`}
              >
                {FILTER_LABEL[option]}
              </Link>
            );
          })}
        </nav>

        {rows.length === 0 && (
          <p className="mt-6 rounded-xl bg-secondary p-6 text-center text-base text-muted-foreground">
            No reports here.
          </p>
        )}

        {/* Phones and tablets: one card per report. */}
        <ul className="mt-4 space-y-3 lg:hidden">
          {rows.map((report) => {
            const figures = areaFigures(report.area);
            return (
              <li key={report.id} className="rounded-xl border border-border bg-card p-4 shadow-card">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                  <ReportPhoto src={report.photo} area={report.area} className="size-20" />
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-bold wrap-break-word text-foreground">
                      {report.area}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      <RiskBadge area={report.area} />
                      <StatusBadge status={report.status} />
                    </div>
                  </div>
                </div>
                <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-base text-foreground">
                  <li>{figures.blocked}</li>
                  <li>{figures.rain}</li>
                  <li>{figures.floods}</li>
                  <li>{figures.posts}</li>
                </ul>
                {report.status !== "Cleared" && (
                  <button
                    type="button"
                    onClick={() => markCleared(report.id)}
                    disabled={!hydrated}
                    className={`${smallButton} mt-3 w-full`}
                  >
                    Mark as Cleared
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {/* Wide screens: the full table. */}
        {rows.length > 0 && (
          <div className="mt-4 hidden overflow-x-auto rounded-xl border border-border shadow-card lg:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary text-secondary-foreground">
                <tr>
                  {[
                    "Photo",
                    "Area",
                    "Drainage Blockage",
                    "Rainfall",
                    "Past Floods",
                    "Social Posts",
                    "Total Flood Risk",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} scope="col" className="px-3 py-3 font-bold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((report) => {
                  const figures = areaFigures(report.area);
                  return (
                    <tr key={report.id} className="border-t border-border bg-card">
                      <td className="px-3 py-3">
                        <ReportPhoto src={report.photo} area={report.area} className="h-12 w-16" />
                      </td>
                      <th scope="row" className="px-3 py-3 text-base font-bold text-foreground">
                        {report.area}
                      </th>
                      <td className="px-3 py-3">{figures.blocked}</td>
                      <td className="px-3 py-3">{figures.rain}</td>
                      <td className="px-3 py-3">{figures.floods}</td>
                      <td className="px-3 py-3">{figures.posts}</td>
                      <td className="px-3 py-3">
                        <RiskBadge area={report.area} />
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={report.status} />
                      </td>
                      <td className="px-3 py-3">
                        {report.status !== "Cleared" && (
                          <button
                            type="button"
                            onClick={() => markCleared(report.id)}
                            disabled={!hydrated}
                            className={smallButton}
                          >
                            Mark as Cleared
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
