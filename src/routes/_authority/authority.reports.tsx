import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import {
  AuthorityReportCard,
  officialButton,
  officialButtonOutline,
  officialLabel,
  ReportMapPanel,
} from "@/components/authority-parts";
import { PageError } from "@/components/PageError";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RiskLevel } from "@/lib/flood-data";
import {
  byHighestRisk,
  filterReports,
  isReportStatus,
  isRiskLevel,
  REPORT_STATUSES,
  RISK_LABEL,
  RISK_LEVELS,
  type ReportStatus,
} from "@/lib/reports";
import { allReportsQuery } from "@/lib/reports-data";

interface ReportSearch {
  area?: string;
  risk?: RiskLevel;
  status?: ReportStatus;
  view?: "map";
}

/** Drops the empty filters so the address stays short. */
function cleanSearch(input: {
  area?: string | undefined;
  risk?: string | undefined;
  status?: string | undefined;
  view?: string | undefined;
}): ReportSearch {
  const out: ReportSearch = {};
  if (input.area) out.area = input.area.slice(0, 60);
  if (input.risk && isRiskLevel(input.risk)) out.risk = input.risk;
  if (input.status && isReportStatus(input.status)) out.status = input.status;
  if (input.view === "map") out.view = "map";
  return out;
}

const text = (value: unknown) => (typeof value === "string" ? value : undefined);

export const Route = createFileRoute("/_authority/authority/reports")({
  validateSearch: (search: Record<string, unknown>): ReportSearch =>
    cleanSearch({
      area: text(search["area"]),
      risk: text(search["risk"]),
      status: text(search["status"]),
      view: text(search["view"]),
    }),
  head: () => ({
    meta: [
      { title: "All Reports | FloodGuard Authority Portal" },
      { name: "description", content: "Every drainage report, with filters and a map." },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(allReportsQuery),
  component: AllReportsPage,
  errorComponent: PageError,
});

const ALL = "all";

function FilterSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string | undefined;
  options: readonly { value: string; label: string }[];
  onChange: (value: string | undefined) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={officialLabel}>
        {label}
      </label>
      <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? undefined : v)}>
        <SelectTrigger id={id} className="min-h-11 w-full rounded-md border-2 bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function AllReportsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: reports } = useSuspenseQuery(allReportsQuery);

  const shown = byHighestRisk(filterReports(reports, search));
  const areas = [...new Set(reports.map((r) => r.area))].sort((a, b) => a.localeCompare(b));
  const set = (patch: Parameters<typeof cleanSearch>[0]) =>
    void navigate({ to: ".", search: cleanSearch({ ...search, ...patch }), replace: true });
  const mapView = search.view === "map";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground">All Reports</h1>
      <p className="mt-1 text-base text-muted-foreground">Highest flood risk first.</p>

      <div className="mt-6 grid gap-3 rounded-md border border-border bg-secondary p-4 sm:grid-cols-3">
        <FilterSelect
          id="filter-area"
          label="Area"
          value={search.area}
          options={areas.map((area) => ({ value: area, label: area }))}
          onChange={(area) => set({ area })}
        />
        <FilterSelect
          id="filter-risk"
          label="Risk level"
          value={search.risk}
          options={RISK_LEVELS.map((level) => ({ value: level, label: RISK_LABEL[level] }))}
          onChange={(risk) => set({ risk })}
        />
        <FilterSelect
          id="filter-status"
          label="Status"
          value={search.status}
          options={REPORT_STATUSES.map((status) => ({ value: status, label: status }))}
          onChange={(status) => set({ status })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-base font-semibold text-foreground">
          {shown.length} of {reports.length} {reports.length === 1 ? "report" : "reports"}
        </p>
        <div role="group" aria-label="View" className="flex gap-2">
          <button
            type="button"
            aria-pressed={!mapView}
            onClick={() => set({ view: undefined })}
            className={mapView ? officialButtonOutline : officialButton}
          >
            List View
          </button>
          <button
            type="button"
            aria-pressed={mapView}
            onClick={() => set({ view: "map" })}
            className={mapView ? officialButton : officialButtonOutline}
          >
            Map View
          </button>
        </div>
      </div>

      {shown.length === 0 && (
        <p className="mt-4 rounded-md bg-secondary p-5 text-base text-muted-foreground">
          No reports match these filters.
        </p>
      )}
      {mapView ? (
        <div className="mt-4">
          <ReportMapPanel reports={shown} />
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {shown.map((report) => (
            <AuthorityReportCard key={report.id} report={report} />
          ))}
        </ul>
      )}
    </div>
  );
}
