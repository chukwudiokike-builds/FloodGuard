import { Check } from "lucide-react";

import { AREA_DATA, riskLevel, type Area, type RiskLevel } from "@/lib/flood-data";
import type { ReportStatus } from "@/lib/demo-reports";

const riskBadgeClass: Record<RiskLevel, string> = {
  high: "bg-risk-high text-risk-high-foreground",
  medium: "bg-risk-medium text-risk-medium-foreground",
  low: "bg-risk-low text-risk-low-foreground",
};
const riskDotClass: Record<RiskLevel, string> = {
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-risk-low",
};

/** "92% HIGH" in the risk colour for that area. */
export function RiskBadge({ area }: { area: Area }) {
  const percent = AREA_DATA[area].riskPercent;
  const level = riskLevel(percent);
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-sm font-bold ${riskBadgeClass[level]}`}
    >
      {percent}% {level.toUpperCase()}
    </span>
  );
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  if (status === "Cleared") {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-risk-low px-3 py-1 text-sm font-bold text-risk-low-foreground">
        <Check className="size-4" aria-hidden="true" />
        Cleared
      </span>
    );
  }
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full border border-input bg-secondary px-3 py-1 text-sm font-bold text-secondary-foreground">
      {status}
    </span>
  );
}

export function StatBox({
  label,
  value,
  risk,
  className = "",
}: {
  label: string;
  value: number;
  /** Shows a dot in that risk colour next to the label. */
  risk?: RiskLevel;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-border bg-card p-4 shadow-card ${className}`}>
      <dt className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        {risk && (
          <span className={`size-2.5 shrink-0 rounded-full ${riskDotClass[risk]}`} aria-hidden="true" />
        )}
        {label}
      </dt>
      <dd className="mt-1 font-display text-3xl font-extrabold text-foreground">{value}</dd>
    </div>
  );
}

export function ReportPhoto({
  src,
  area,
  className,
}: {
  src: string;
  area: Area;
  className: string;
}) {
  return (
    <img
      src={src}
      alt={`Drainage in ${area}`}
      width={640}
      height={480}
      loading="lazy"
      className={`shrink-0 rounded-lg border border-border object-cover ${className}`}
    />
  );
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

/** The four figures behind an area's flood risk, as short labels. */
export function areaFigures(area: Area) {
  const d = AREA_DATA[area];
  return {
    blocked: `${d.drainageBlocked}% blocked`,
    rain: `${d.rainfallMm}mm rain`,
    floods: plural(d.pastFloods, "past flood", "past floods"),
    posts: plural(d.socialPosts, "post", "posts"),
  };
}
