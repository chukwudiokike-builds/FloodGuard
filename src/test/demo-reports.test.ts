import { describe, expect, it } from "vitest";

import { AUTHORITY_REPORTS, initials, priorityList } from "@/lib/demo-reports";

const areas = (list: { area: string }[]) => list.map((r) => r.area);

describe("authority priority list", () => {
  it("lists the brief's reports with the highest flood risk first", () => {
    expect(areas(priorityList(AUTHORITY_REPORTS, "all"))).toEqual([
      "Marian Road",
      "Watt Market",
      "Atimbo Road",
      "8 Miles",
      "Goldie Street",
    ]);
  });

  it("filters by risk level", () => {
    expect(areas(priorityList(AUTHORITY_REPORTS, "high"))).toEqual([
      "Marian Road",
      "Watt Market",
      "Atimbo Road",
    ]);
    expect(areas(priorityList(AUTHORITY_REPORTS, "medium"))).toEqual(["8 Miles"]);
    expect(areas(priorityList(AUTHORITY_REPORTS, "low"))).toEqual(["Goldie Street"]);
  });

  it("shows a report under Cleared once it is marked as cleared", () => {
    expect(areas(priorityList(AUTHORITY_REPORTS, "cleared"))).toEqual(["Goldie Street"]);
    const marked = AUTHORITY_REPORTS.map((r) =>
      r.area === "Marian Road" ? { ...r, status: "Cleared" as const } : r,
    );
    expect(areas(priorityList(marked, "cleared"))).toEqual(["Marian Road", "Goldie Street"]);
  });
});

describe("a report for a road the user typed in", () => {
  it("appears in the priority list under its own name", () => {
    const withCustom = [
      { id: "s-1", area: "My Street, Calabar", status: "Pending" as const, photo: "" },
      ...AUTHORITY_REPORTS,
    ];
    expect(areas(priorityList(withCustom, "all"))).toContain("My Street, Calabar");
  });
});

describe("profile initials", () => {
  it("uses the first letters of the name", () => {
    expect(initials("Demo User")).toBe("DU");
  });
});
