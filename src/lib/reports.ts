import { areaData, riskLevel, type RiskLevel } from "./flood-data";

export const REPORT_STATUSES = ["Pending", "Verified", "Cleared"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export function isReportStatus(value: string): value is ReportStatus {
  return (REPORT_STATUSES as readonly string[]).includes(value);
}

export const RISK_LEVELS = ["high", "medium", "low"] as const;
export const RISK_LABEL: Record<RiskLevel, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function isRiskLevel(value: string): value is RiskLevel {
  return (RISK_LEVELS as readonly string[]).includes(value);
}

export interface Report {
  id: string;
  area: string;
  description: string;
  status: ReportStatus;
  /** Link to the drainage photo, or null when it could not be loaded. */
  photo: string | null;
  assignedTeam: string | null;
  createdAt: string;
  /** When an authority marked it as cleared. */
  clearedAt: string | null;
  /** Who sent it. Only authorities receive this; null for the sample reports. */
  reporter: { name: string; email: string } | null;
}

/** Highest flood risk first, e.g. 92% before 70%. */
export function byHighestRisk<T extends { area: string }>(reports: readonly T[]): T[] {
  return [...reports].sort(
    (a, b) => areaData(b.area).riskPercent - areaData(a.area).riskPercent,
  );
}

export interface ReportFilters {
  area?: string | undefined;
  risk?: RiskLevel | undefined;
  status?: ReportStatus | undefined;
}

export function filterReports<T extends { area: string; status: ReportStatus }>(
  reports: readonly T[],
  { area, risk, status }: ReportFilters,
): T[] {
  return reports.filter(
    (report) =>
      (!area || report.area === area) &&
      (!status || report.status === status) &&
      (!risk || riskLevel(areaData(report.area).riskPercent) === risk),
  );
}

/** How many different areas still have a high risk report that is not cleared. */
export function highRiskAreaCount(
  reports: readonly { area: string; status: ReportStatus }[],
): number {
  return new Set(
    reports
      .filter((r) => r.status !== "Cleared" && riskLevel(areaData(r.area).riskPercent) === "high")
      .map((r) => r.area),
  ).size;
}

export function startOfToday(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Monday of this week, at midnight. */
export function startOfWeek(now: Date): Date {
  const day = startOfToday(now);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function dateAndTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
