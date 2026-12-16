import eightMilesPhoto from "@/assets/drain-8-miles.jpg.asset.json";
import atimboPhoto from "@/assets/drain-atimbo.jpg.asset.json";
import goldiePhoto from "@/assets/drain-goldie.jpg.asset.json";
import marianRoadPhoto from "@/assets/drain-marian-road.jpg.asset.json";
import wattMarketPhoto from "@/assets/drain-watt-market.jpg.asset.json";

import { areaData, riskLevel } from "./flood-data";

export type ReportStatus = "Pending" | "Inspected" | "Cleared";

export interface DrainageReport {
  id: string;
  area: string;
  status: ReportStatus;
  /** Photo of the drainage. */
  photo: string;
}

/** Reports the authority sees. Flood figures come from areaData, by area. */
export const AUTHORITY_REPORTS: DrainageReport[] = [
  { id: "r-goldie", area: "Goldie Street", status: "Cleared", photo: goldiePhoto.url },
  { id: "r-8-miles", area: "8 Miles", status: "Inspected", photo: eightMilesPhoto.url },
  { id: "r-marian-road", area: "Marian Road", status: "Pending", photo: marianRoadPhoto.url },
  { id: "r-atimbo", area: "Atimbo Road", status: "Pending", photo: atimboPhoto.url },
  { id: "r-watt-market", area: "Watt Market", status: "Pending", photo: wattMarketPhoto.url },
];

/** Demo totals for the whole city, shown in the boxes above the list. */
export const REPORT_TOTALS = { total: 24, high: 9, medium: 8, low: 7, cleared: 6 };

export const REPORT_FILTERS = ["all", "high", "medium", "low", "cleared"] as const;
export type ReportFilter = (typeof REPORT_FILTERS)[number];

export const FILTER_LABEL: Record<ReportFilter, string> = {
  all: "All",
  high: "High Risk",
  medium: "Medium Risk",
  low: "Low Risk",
  cleared: "Cleared",
};

export function isReportFilter(value: string): value is ReportFilter {
  return (REPORT_FILTERS as readonly string[]).includes(value);
}

/** Reports that match the filter, highest flood risk first. */
export function priorityList<T extends { area: string; status: ReportStatus }>(
  reports: readonly T[],
  filter: ReportFilter,
): T[] {
  return reports
    .filter((report) => {
      if (filter === "all") return true;
      if (filter === "cleared") return report.status === "Cleared";
      return riskLevel(areaData(report.area).riskPercent) === filter;
    })
    .sort((a, b) => areaData(b.area).riskPercent - areaData(a.area).riskPercent);
}

export const DEMO_USER = {
  name: "Demo User",
  location: "Calabar",
  phone: "0803 XXX XXXX",
  alertsReceived: 5,
};

export interface MyReport extends DrainageReport {
  date: string;
}

export const MY_REPORTS: MyReport[] = [
  { id: "m-1", area: "Marian Road", date: "Dec 14", status: "Pending", photo: marianRoadPhoto.url },
  { id: "m-2", area: "Watt Market", date: "Dec 13", status: "Inspected", photo: wattMarketPhoto.url },
  { id: "m-3", area: "Goldie Street", date: "Dec 12", status: "Cleared", photo: goldiePhoto.url },
];

export const MY_WATCHED_AREAS: string[] = ["Marian Road", "Watt Market"];

export const MY_ALERTS = [
  { id: "a-1", text: "Flood Likely in Marian Road tomorrow", when: "10 mins ago" },
  { id: "a-2", text: "Your report in Goldie Street has been cleared", when: "2 days ago" },
];

/** Up to two letters for the profile picture, e.g. "Demo User" -> "DU". */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}
