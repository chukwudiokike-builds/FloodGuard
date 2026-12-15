import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { Bell, BellOff, MapPin, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";

import {
  areaFigures,
  ReportPhoto,
  RiskBadge,
  StatBox,
  StatusBadge,
} from "@/components/dashboard-parts";
import {
  bigButtonOutline,
  fieldInput,
  fieldLabel,
  smallButton,
  smallButtonOutline,
} from "@/components/form-styles";
import {
  DEMO_USER,
  initials,
  MY_ALERTS,
  MY_REPORTS,
  MY_WATCHED_AREAS,
} from "@/lib/demo-reports";
import { AREAS, isArea, type Area } from "@/lib/flood-data";

const title = "My Dashboard | DrainGuard AI";
const description =
  "Your DrainGuard AI profile, the drainage reports you sent, the areas you watch and your flood alerts.";

export const Route = createFileRoute("/dashboard")({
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
  component: DashboardPage,
});

const sectionHeading = "font-display text-2xl font-bold text-foreground";

function DashboardPage() {
  const hydrated = useHydrated();
  const [profile, setProfile] = useState({
    name: DEMO_USER.name,
    location: DEMO_USER.location,
    phone: DEMO_USER.phone,
  });
  const [draft, setDraft] = useState<typeof profile | null>(null);
  const [watched, setWatched] = useState(
    MY_WATCHED_AREAS.map((area) => ({ area, alertOn: true })),
  );
  const [adding, setAdding] = useState(false);
  const [newArea, setNewArea] = useState("");

  const unwatched = AREAS.filter((area) => !watched.some((w) => w.area === area));

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) return;
    setProfile({ name, location: draft.location.trim(), phone: draft.phone.trim() });
    setDraft(null);
  };

  const addArea = (e: FormEvent) => {
    e.preventDefault();
    if (!isArea(newArea)) return;
    setWatched((list) => [...list, { area: newArea, alertOn: true }]);
    setNewArea("");
    setAdding(false);
  };

  const toggleAlert = (area: Area) =>
    setWatched((list) => list.map((w) => (w.area === area ? { ...w, alertOn: !w.alertOn } : w)));

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground">My Dashboard</h1>

      <section
        aria-labelledby="profile-heading"
        className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card"
      >
        <h2 id="profile-heading" className={sectionHeading}>
          My Profile
        </h2>

        {draft ? (
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            <div>
              <label htmlFor="profile-name" className={fieldLabel}>
                Name
              </label>
              <input
                id="profile-name"
                required
                maxLength={60}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className={fieldInput}
              />
            </div>
            <div>
              <label htmlFor="profile-location" className={fieldLabel}>
                Location
              </label>
              <input
                id="profile-location"
                maxLength={60}
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                className={fieldInput}
              />
            </div>
            <div>
              <label htmlFor="profile-phone" className={fieldLabel}>
                Phone
              </label>
              <input
                id="profile-phone"
                type="tel"
                maxLength={20}
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className={fieldInput}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="submit" className={smallButton}>
                Save Profile
              </button>
              <button type="button" onClick={() => setDraft(null)} className={smallButtonOutline}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
              <span
                className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary font-display text-3xl font-extrabold text-primary-foreground"
                aria-hidden="true"
              >
                {initials(profile.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-bold text-foreground">
                  {profile.name}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-base text-muted-foreground">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{profile.location}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-base text-muted-foreground">
                  <Phone className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{profile.phone}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDraft(profile)}
              disabled={!hydrated}
              className={`${smallButtonOutline} mt-4 w-full`}
            >
              Edit Profile
            </button>
          </>
        )}
      </section>

      <dl className="mt-4 grid grid-cols-3 gap-3">
        <StatBox label="My Reports" value={MY_REPORTS.length} />
        <StatBox label="Areas I Watch" value={watched.length} />
        <StatBox label="Alerts Received" value={DEMO_USER.alertsReceived} />
      </dl>

      <section aria-labelledby="reports-heading" className="mt-10">
        <h2 id="reports-heading" className={sectionHeading}>
          My Reports
        </h2>
        <ul className="mt-4 space-y-3">
          {MY_REPORTS.map((report) => (
            <li
              key={report.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <ReportPhoto src={report.photo} area={report.area} className="size-24" />
              <div className="min-w-0">
                <h3 className="truncate font-display text-xl font-bold text-foreground">
                  {report.area}
                </h3>
                <p className="text-base text-muted-foreground">
                  {report.date} · {areaFigures(report.area).blocked}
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
        <ul className="mt-4 space-y-3">
          {watched.map(({ area, alertOn }) => (
            <li
              key={area}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-foreground">{area}</h3>
                <div className="mt-1.5">
                  <RiskBadge area={area} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleAlert(area)}
                disabled={!hydrated}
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
            </li>
          ))}
        </ul>

        {adding ? (
          <form onSubmit={addArea} className="mt-4 rounded-xl bg-secondary p-4">
            <label htmlFor="watch-area" className={fieldLabel}>
              Area to watch
            </label>
            <select
              id="watch-area"
              required
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              className={fieldInput}
            >
              <option value="" disabled>
                Choose an area
              </option>
              {unwatched.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="submit" className={smallButton}>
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
        ) : unwatched.length > 0 ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            disabled={!hydrated}
            className={`${bigButtonOutline} mt-4`}
          >
            Add Area to Watch
          </button>
        ) : (
          <p className="mt-4 text-base text-muted-foreground">You are watching every area.</p>
        )}
      </section>

      <section aria-labelledby="alerts-heading" className="mt-10">
        <h2 id="alerts-heading" className={sectionHeading}>
          My Alerts
        </h2>
        <ul className="mt-4 space-y-3">
          {MY_ALERTS.map((alert) => (
            <li
              key={alert.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl bg-accent p-4"
            >
              <Bell className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-base font-semibold text-foreground">{alert.text}</p>
                <p className="text-sm text-muted-foreground">{alert.when}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
