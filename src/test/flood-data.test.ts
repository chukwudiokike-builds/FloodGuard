import { describe, expect, it } from "vitest";

import { AREA_DATA, riskLevel, type Area, type RiskLevel } from "@/lib/flood-data";

// Demo figures exactly as given in the brief.
const BRIEF: [Area, number, number, number, number, number, RiskLevel][] = [
  ["Marian Road", 85, 48, 3, 5, 92, "high"],
  ["Watt Market", 78, 48, 2, 4, 88, "high"],
  ["8 Miles", 45, 48, 1, 1, 54, "medium"],
  ["Atimbo", 72, 35, 2, 3, 76, "high"],
  ["Goldie", 15, 10, 0, 0, 18, "low"],
  ["Calabar South", 25, 12, 1, 1, 30, "low"],
];

describe("flood risk demo data", () => {
  it.each(BRIEF)(
    "%s matches the brief",
    (area, drainage, rain, floods, posts, percent, level) => {
      const data = AREA_DATA[area];
      expect(data.drainageBlocked).toBe(drainage);
      expect(data.rainfallMm).toBe(rain);
      expect(data.pastFloods).toBe(floods);
      expect(data.socialPosts).toBe(posts);
      expect(data.riskPercent).toBe(percent);
      expect(riskLevel(data.riskPercent)).toBe(level);
    },
  );
});
