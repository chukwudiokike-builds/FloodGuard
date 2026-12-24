import { Link } from "@tanstack/react-router";
import { CloudRain, History, Lightbulb, MessageCircle, Waves } from "lucide-react";
import { Suspense, type ComponentType } from "react";
import { WatchAreaButton } from "./WatchAreaButton";

import {
  areaData,
  RISK_HEADLINE,
  rainfallLabel,
  riskLevel,
  type RiskLevel,
} from "@/lib/flood-data";

import { bigButton, bigButtonOutline } from "./form-styles";

const bannerClass: Record<RiskLevel, string> = {
  high: "bg-risk-high text-risk-high-foreground",
  medium: "bg-risk-medium text-risk-medium-foreground",
  low: "bg-risk-low text-risk-low-foreground",
};
const barClass: Record<RiskLevel, string> = {
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-risk-low",
};

interface Reason {
  icon: ComponentType<{ className?: string }>;
  title: string;
  value: string;
  note: string;
  /** Bar length, 0-100. */
  fill: number;
}

function plural(count: number, one: string, many: string) {
  return count === 1 ? one : many;
}

function buildReasons(area: string, fromPhoto: boolean): Reason[] {
  const d = areaData(area);
  return [
    {
      icon: Waves,
      title: "Drainage Blockage",
      value: `${d.drainageBlocked}% blocked`,
      note: fromPhoto ? "From your photo" : "From recent reports",
      fill: d.drainageBlocked,
    },
    {
      icon: CloudRain,
      title: "Rainfall",
      value: `${d.rainfallMm}mm expected tomorrow`,
      note: rainfallLabel(d.rainfallMm),
      fill: Math.min(100, (d.rainfallMm / 60) * 100),
    },
    {
      icon: History,
      title: "Past Flood History",
      value:
        d.pastFloods === 0
          ? "No floods before"
          : `Flooded ${d.pastFloods} ${plural(d.pastFloods, "time", "times")} before`,
      note: d.lastFlood ? `Last flood ${d.lastFlood}` : "No flood on record",
      fill: Math.min(100, (d.pastFloods / 3) * 100),
    },
    {
      icon: MessageCircle,
      title: "Social Media Posts",
      value:
        d.socialPosts === 0
          ? "No posts about flooding in this area"
          : `${d.socialPosts} ${plural(d.socialPosts, "person", "people")} posted "water rising" about this area`,
      note: "From community posts",
      fill: Math.min(100, (d.socialPosts / 5) * 100),
    },
  ];
}

export function ResultCard({
  area,
  page,
  onReset,
  userId,
}: {
  area: string;
  /** The page showing the card: its own button starts over instead of navigating. */
  page: "report" | "check";
  onReset: () => void;
  userId: string;
}) {
  const data = areaData(area);
  const level = riskLevel(data.riskPercent);
  const reasons = buildReasons(area, page === "report");

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className={`px-5 py-6 text-center ${bannerClass[level]}`}>
        <p className="text-sm font-semibold uppercase tracking-widest opacity-90">Flood risk for</p>
        <h2 className="font-display text-2xl font-bold wrap-break-word">{area}</h2>
        <p className="mt-3 font-display text-7xl font-extrabold leading-none">
          {data.riskPercent}%
        </p>
        <p className="mt-3 text-xl font-bold leading-snug" data-testid="prediction">
          {data.riskPercent}% {RISK_HEADLINE[level]}
        </p>
      </div>

      <div className="space-y-6 px-5 py-6">
        <section aria-labelledby="why-heading">
          <h3 id="why-heading" className="font-display text-xl font-bold text-foreground">
            Why?
          </h3>
          <ol className="mt-4 space-y-5">
            {reasons.map((reason) => {
              const Icon = reason.icon;
              const reasonLevel = riskLevel(reason.fill);
              return (
                <li key={reason.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-muted-foreground">{reason.title}</p>
                    <p className="text-base font-bold text-foreground">{reason.value}</p>
                    <div
                      className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full rounded-full ${barClass[reasonLevel]}`}
                        style={{ width: `${Math.max(reason.fill, 3)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">{reason.note}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="rounded-xl bg-accent p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-primary">
            <Lightbulb className="size-4" aria-hidden="true" />
            AI Advice
          </h3>
          <p className="mt-1.5 text-lg font-semibold text-foreground">{data.advice}</p>
        </section>

        <Suspense fallback={<p role="status">Loading watched areas...</p>}>
          <WatchAreaButton key={area} area={area} userId={userId} />
        </Suspense>
        <div className="grid gap-3 sm:grid-cols-2">
          {page === "check" ? (
            <button type="button" onClick={onReset} className={bigButton}>
              Check Another Area
            </button>
          ) : (
            <Link to="/check-risk" className={bigButton}>
              Check Another Area
            </Link>
          )}
          {page === "report" ? (
            <button type="button" onClick={onReset} className={bigButtonOutline}>
              Report Another Drainage
            </button>
          ) : (
            <Link to="/report" className={bigButtonOutline}>
              Report Another Drainage
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
