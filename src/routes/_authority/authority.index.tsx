import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import {
  AuthorityReportCard,
  officialButton,
  officialButtonOutline,
  officialHeading,
  ReportMapPanel,
} from "@/components/authority-parts";
import { StatBox } from "@/components/dashboard-parts";
import { PageError } from "@/components/PageError";
import { byHighestRisk, highRiskAreaCount } from "@/lib/reports";
import { allReportsQuery, reportCountsQuery } from "@/lib/reports-data";

const PRIORITY_COUNT = 4;

export const Route = createFileRoute("/_authority/authority/")({
  head: () => ({
    meta: [
      { title: "Authority Dashboard | FloodGuard Authority Portal" },
      { name: "description", content: "Flood reports and priorities for authorities." },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(allReportsQuery),
      context.queryClient.ensureQueryData(reportCountsQuery),
    ]),
  component: AuthorityDashboard,
  errorComponent: PageError,
});

function AuthorityDashboard() {
  const { data: reports } = useSuspenseQuery(allReportsQuery);
  const { data: counts } = useSuspenseQuery(reportCountsQuery);
  const open = byHighestRisk(reports.filter((r) => r.status !== "Cleared"));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-foreground">Authority Dashboard</h1>
        <Link to="/authority/alerts" className={officialButton}>
          Send Flood Alert to Area
        </Link>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatBox label="Total Reports Today" value={counts.today} className="rounded-md" />
        <StatBox
          label="High Risk Areas"
          value={highRiskAreaCount(reports)}
          risk="high"
          className="rounded-md"
        />
        <StatBox
          label="Cleared This Week"
          value={counts.clearedThisWeek}
          risk="low"
          className="rounded-md"
        />
        <StatBox
          label="Pending Reports"
          value={counts.pending}
          risk="medium"
          className="rounded-md"
        />
      </dl>

      <section aria-labelledby="priority-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="priority-heading" className={officialHeading}>
            Priority Reports (highest risk first)
          </h2>
          <Link to="/authority/reports" className={officialButtonOutline}>
            See All Reports
          </Link>
        </div>
        {open.length === 0 && (
          <p className="mt-4 rounded-md bg-secondary p-5 text-base text-muted-foreground">
            No open reports. Every report has been cleared.
          </p>
        )}
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {open.slice(0, PRIORITY_COUNT).map((report) => (
            <AuthorityReportCard key={report.id} report={report} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="map-heading" className="mt-10">
        <h2 id="map-heading" className={officialHeading}>
          Map of Open Reports
        </h2>
        <div className="mt-4">
          <ReportMapPanel reports={open} />
        </div>
      </section>
    </div>
  );
}
