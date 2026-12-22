import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

import { areaData, riskLevel, ROAD_LOCATIONS } from "@/lib/flood-data";
import type { Report } from "@/lib/reports";

const CALABAR: [number, number] = [4.9757, 8.3417];

/** Pins for the reports whose road has a known map position. Loaded in the browser only. */
export default function ReportMap({ reports }: { reports: readonly Report[] }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!holder.current) return;
    const map = L.map(holder.current, { scrollWheelZoom: false }).setView(CALABAR, 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const byArea = new Map<string, Report[]>();
    for (const report of reports) {
      byArea.set(report.area, [...(byArea.get(report.area) ?? []), report]);
    }
    const points: [number, number][] = [];
    for (const [area, list] of byArea) {
      const at = ROAD_LOCATIONS[area];
      if (!at) continue;
      const point: [number, number] = [at[0], at[1]];
      points.push(point);
      const percent = areaData(area).riskPercent;
      const level = riskLevel(percent);
      // Built as text nodes: road names can be typed in by residents.
      const label = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = area;
      const detail = document.createElement("div");
      const open = list.filter((r) => r.status !== "Cleared").length;
      detail.textContent = `${percent}% ${level.toUpperCase()} · ${list.length} ${list.length === 1 ? "report" : "reports"}, ${open} not cleared`;
      label.append(name, detail);
      L.marker(point, {
        title: area,
        alt: `${area}: ${percent}% ${level} risk`,
        icon: L.divIcon({
          className: "",
          html: `<span class="map-pin map-pin-${level}"></span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
      })
        .bindPopup(label)
        .addTo(map);
    }
    if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
    else if (points[0]) map.setView(points[0], 15);

    return () => {
      map.remove();
    };
  }, [reports]);

  return (
    <div
      ref={holder}
      role="region"
      aria-label="Map of reports"
      className="isolate h-80 w-full rounded-md border border-border sm:h-112"
    />
  );
}
