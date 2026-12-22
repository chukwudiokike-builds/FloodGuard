import { describe, expect, it } from "vitest";

import { loginRedirect, portalRedirect, topRole } from "@/lib/portal-rules";
import { byHighestRisk, filterReports, highRiskAreaCount } from "@/lib/reports";

describe("who may open which portal", () => {
  it("sends a resident who opens an authority page to Access Denied", () => {
    expect(portalRedirect("authority", "user")).toBe("/unauthorized");
  });
  it("sends an authority who opens a resident page to the authority dashboard", () => {
    expect(portalRedirect("resident", "authority")).toBe("/authority");
    expect(portalRedirect("resident", "admin")).toBe("/authority");
  });
  it("sends signed-out visitors to the login page of that portal", () => {
    expect(portalRedirect("resident", null)).toBe("/login");
    expect(portalRedirect("authority", null)).toBe("/authority/login");
  });
  it("lets each role into its own portal", () => {
    expect(portalRedirect("resident", "user")).toBeNull();
    expect(portalRedirect("authority", "authority")).toBeNull();
    expect(portalRedirect("authority", "admin")).toBeNull();
  });
  it("never lets a resident through the authority login", () => {
    expect(loginRedirect("authority", "user")).toBe("/unauthorized");
    expect(loginRedirect("resident", "user")).toBe("/dashboard");
    expect(loginRedirect("resident", "authority")).toBe("/authority");
  });
  it("treats an account with no role as a resident", () => {
    expect(topRole([])).toBe("user");
    expect(topRole(["user", "authority"])).toBe("authority");
  });
});

describe("authority report list", () => {
  const reports = [
    { area: "Goldie Street", status: "Cleared" as const },
    { area: "Marian Road", status: "Pending" as const },
    { area: "8 Miles", status: "Verified" as const },
  ];
  it("puts the highest risk first", () => {
    expect(byHighestRisk(reports).map((r) => r.area)).toEqual([
      "Marian Road",
      "8 Miles",
      "Goldie Street",
    ]);
  });
  it("filters by area, risk level and status", () => {
    expect(filterReports(reports, { area: "8 Miles" })).toHaveLength(1);
    expect(filterReports(reports, { risk: "high" }).map((r) => r.area)).toEqual(["Marian Road"]);
    expect(filterReports(reports, { status: "Cleared" }).map((r) => r.area)).toEqual([
      "Goldie Street",
    ]);
  });
  it("counts high risk areas that are not cleared", () => {
    expect(highRiskAreaCount(reports)).toBe(1);
  });
});
