import { describe, expect, it } from "vitest";

import {
  AREA_DATA,
  areaData,
  cleanRoadName,
  riskLevel,
  ROADS,
  type RiskLevel,
} from "@/lib/flood-data";

// Demo figures exactly as given in the brief.
const BRIEF: [string, number, number, number, number, number, RiskLevel][] = [
  ["Marian Road", 85, 48, 3, 5, 92, "high"],
  ["Watt Market", 78, 48, 2, 4, 88, "high"],
  ["8 Miles", 45, 48, 1, 1, 54, "medium"],
  ["Atimbo Road", 72, 35, 2, 3, 76, "high"],
  ["Goldie Street", 15, 10, 0, 0, 18, "low"],
  ["Calabar South Road", 25, 12, 1, 1, 30, "low"],
];

describe("flood risk demo data", () => {
  it.each(BRIEF)(
    "%s matches the brief",
    (area, drainage, rain, floods, posts, percent, level) => {
      const data = areaData(area);
      expect(data.drainageBlocked).toBe(drainage);
      expect(data.rainfallMm).toBe(rain);
      expect(data.pastFloods).toBe(floods);
      expect(data.socialPosts).toBe(posts);
      expect(data.riskPercent).toBe(percent);
      expect(riskLevel(data.riskPercent)).toBe(level);
    },
  );

  it("uses 70% and 40% as the risk thresholds", () => {
    expect(riskLevel(70)).toBe("high");
    expect(riskLevel(69)).toBe("medium");
    expect(riskLevel(40)).toBe("medium");
    expect(riskLevel(39)).toBe("low");
  });
});

describe("road list", () => {
  it("has the owner's 59 roads, starting with Marian Road and ending with Eyo Edem Street", () => {
    expect(ROADS).toHaveLength(59);
    expect(new Set(ROADS).size).toBe(59);
    expect(ROADS[0]).toBe("Marian Road");
    expect(ROADS.at(-1)).toBe("Eyo Edem Street");
  });

  it("only keeps figures for roads that are in the list", () => {
    for (const road of Object.keys(AREA_DATA)) expect(ROADS).toContain(road);
  });

  it("gives every road, listed or typed in, a risk between 0 and 100 that does not change", () => {
    for (const road of [...ROADS, "My Street, Calabar"]) {
      const { riskPercent } = areaData(road);
      expect(riskPercent).toBeGreaterThanOrEqual(0);
      expect(riskPercent).toBeLessThanOrEqual(100);
      expect(areaData(road).riskPercent).toBe(riskPercent);
    }
  });
});

describe("typed road names", () => {
  it("keeps any road name the user types", () => {
    expect(cleanRoadName("  My   Street, Calabar ")).toBe("My Street, Calabar");
  });

  it("uses the listed spelling when the typed road is already listed", () => {
    expect(cleanRoadName("marian road")).toBe("Marian Road");
  });

  it("rejects an empty name", () => {
    expect(cleanRoadName("   ")).toBeNull();
  });
});
