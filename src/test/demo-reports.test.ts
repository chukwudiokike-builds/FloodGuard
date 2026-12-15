import { describe, expect, it } from "vitest";

import { AUTHORITY_REPORTS, initials, priorityList } from "@/lib/demo-reports";

const areas = (list: { area: string }[]) => list.map((r) => r.area);

describe("authority priority list", () => {
  it("lists the brief's reports with the highest flood risk first", () => {
    expect(areas(priorityList(AUTHORITY_REPORTS, "all"))).toEqual([
      "Marian Road",
      "Watt Market",
      "Atimbo",
      "8 Miles",
      "Goldie",
    ]);
  });

  it("filters by risk level", () => {
    expect(areas(priorityList(AUTHORITY_REPORTS, "high"))).toEqual([
      "Marian Road",
      "Watt Market",
      "Atimbo",
    ]);
    expect(areas(priorityList(AUTHORITY_REPORTS, "medium"))).toEqual(["8 Miles"]);
    expect(areas(priorityList(AUTHORITY_REPORTS, "low"))).toEqual(["Goldie"]);
  });

  it("shows a report under Cleared once it is marked as cleared", () => {
    expect(areas(priorityList(AUTHORITY_REPORTS, "cleared"))).toEqual(["Goldie"]);
    const marked = AUTHORITY_REPORTS.map((r) =>
      r.area === "Marian Road" ? { ...r, status: "Cleared" as const } : r,
    );
    expect(areas(priorityList(marked, "cleared"))).toEqual(["Marian Road", "Goldie"]);
  });
});

describe("profile initials", () => {
  it("uses the first letters of the name", () => {
    expect(initials("Demo User")).toBe("DU");
  });
});
