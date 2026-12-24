import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, BellOff } from "lucide-react";
import { useState, type FormEvent } from "react";

import { areaFigures, ReportPhoto, RiskBadge, StatusBadge } from "@/components/dashboard-parts";
import {
  bigButton,
  bigButtonOutline,
  smallButton,
  smallButtonOutline,
} from "@/components/form-styles";
import { PageError } from "@/components/PageError";
import { RoadPicker } from "@/components/RoadPicker";
import { cleanRoadName, ROADS } from "@/lib/flood-data";
import { pageHead } from "@/lib/page-head";
import { dateAndTime, shortDate } from "@/lib/reports";
import {
  alertsQuery,
  myReportsQuery,
  removeWatchedArea,
  setAreaAlert,
  watchArea,
  watchedAreasQuery,
} from "@/lib/reports-data";

export const Route = createFileRoute("/_resident/dashboard")({
  head: () =>
    pageHead(
      "My Dashboard | FloodGuard AI",
      "The drainage reports you sent, the areas you watch and your flood alerts.",
    ),
  loader: ({ context }) => {
    const id = context.session.userId;
    return Promise.all([
      context.queryClient.ensureQueryData(myReportsQuery(id)),
      context.queryClient.ensureQueryData(watchedAreasQuery(id)),
      context.queryClient.ensureQueryData(alertsQuery(id)),
    ]);
  },
  component: DashboardPage,
  errorComponent: PageError,
});

const sectionHeading = "font-display text-2xl font-bold text-foreground";
const emptyNote = "mt-4 rounded-xl bg-secondary p-5 text-base text-muted-foreground";

function DashboardPage() {
  const { session } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { data: reports } = useSuspenseQuery(myReportsQuery(session.userId));
  const { data: watched } = useSuspenseQuery(watchedAreasQuery(session.userId));
  const { data: alerts } = useSuspenseQuery(alertsQuery(session.userId));
  const [adding, setAdding] = useState(false);
  const [newArea, setNewArea] = useState("");

  const refreshWatched = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["watched-areas"] }),
      queryClient.invalidateQueries({ queryKey: ["alerts"] }),
    ]);
  const add = useMutation({ mutationFn: watchArea, onSuccess: refreshWatched });
  const toggle = useMutation({
    mutationFn: (item: { id: string; alertOn: boolean }) => setAreaAlert(item.id, item.alertOn),
    onSuccess: refreshWatched,
  });
  const remove = useMutation({ mutationFn: removeWatchedArea, onSuccess: refreshWatched });

  const addArea = (e: FormEvent) => {
    e.preventDefault();
    const road = cleanRoadName(newArea);
    if (!road) return;
    add.mutate(road, {
      onSuccess: () => {
        setNewArea("");
        setAdding(false);
      },
    });
  };

  const notices = [
    ...alerts.map((a) => ({ id: a.id, text: `${a.area}: ${a.message}`, at: a.createdAt })),
    ...reports.flatMap((r) =>
      r.status === "Cleared" && r.clearedAt
        ? [{ id: `c-${r.id}`, text: `Your report in ${r.area} has been cleared`, at: r.clearedAt }]
        : [],
    ),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const unwatched = ROADS.filter((road) => !watched.some((w) => w.area === road));

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground">My Dashboard</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Welcome, {session.fullName || session.email}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/report" className={bigButton}>
          Report Blocked Drainage
        </Link>
        <Link to="/check-risk" className={bigButtonOutline}>
          Check Flood Risk
        </Link>
      </div>

      <section aria-labelledby="reports-heading" className="mt-10">
        <h2 id="reports-heading" className={sectionHeading}>
          My Reports
        </h2>
        {reports.length === 0 && <p className={emptyNote}>You have not sent a report yet.</p>}
        <ul className="mt-4 space-y-3">
          {reports.map((report) => (
            <li
              key={report.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <ReportPhoto src={report.photo} area={report.area} className="size-24" />
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold wrap-break-word text-foreground">
                  {report.area}
                </h3>
                <p className="text-base text-muted-foreground">
                  {shortDate(report.createdAt)} · {areaFigures(report.area).blocked}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <RiskBadge area={report.area} />
                  <StatusBadge status={report.status} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="watched-heading" className="mt-10">
        <h2 id="watched-heading" className={sectionHeading}>
          My Watched Areas
        </h2>
        {watched.length === 0 && (
          <p className={emptyNote}>Add an area to get flood alerts for it.</p>
        )}
        <ul className="mt-4 space-y-3">
          {watched.map(({ id, area, alertOn }) => (
            <li
              key={id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <div className="min-w-0">
                <h3 className="text-lg font-bold wrap-break-word text-foreground">{area}</h3>
                <div className="mt-1.5">
                  <RiskBadge area={area} />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggle.mutate({ id, alertOn: !alertOn })}
                  disabled={toggle.isPending || remove.isPending}
                  aria-pressed={alertOn}
                  className={alertOn ? smallButton : smallButtonOutline}
                >
                  {alertOn ? (
                    <Bell className="size-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <BellOff className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  {alertOn ? "Alert On" : "Alert Off"}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${area} from watched areas`}
                  disabled={remove.isPending || toggle.isPending}
                  onClick={() => remove.mutate(id)}
                  className={smallButtonOutline}
                >
                  Remove Area
                </button>
              </div>
            </li>
          ))}
        </ul>
        {(add.isError || toggle.isError || remove.isError) && (
          <p role="alert" className="mt-3 text-base font-semibold text-destructive">
            That did not save. Please try again.
          </p>
        )}
        {adding ? (
          <form onSubmit={addArea} className="mt-4 rounded-xl bg-secondary p-4">
            <RoadPicker
              id="watch-area"
              label="Area to watch"
              value={newArea}
              onChange={setNewArea}
              roads={unwatched}
            />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="submit" disabled={add.isPending} className={smallButton}>
                Watch This Area
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdding(false);
                  setNewArea("");
                }}
                className={smallButtonOutline}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className={`${bigButtonOutline} mt-4`}
          >
            Add Area to Watch
          </button>
        )}
      </section>

      <section aria-labelledby="alerts-heading" className="mt-10">
        <h2 id="alerts-heading" className={sectionHeading}>
          My Alerts
        </h2>
        {notices.length === 0 && <p className={emptyNote}>No alerts yet.</p>}
        <ul className="mt-4 space-y-3">
          {notices.map((notice) => (
            <li
              key={notice.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl bg-accent p-4"
            >
              <Bell className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-base font-semibold wrap-break-word text-foreground">
                  {notice.text}
                </p>
                <p className="text-sm text-muted-foreground">{dateAndTime(notice.at)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
