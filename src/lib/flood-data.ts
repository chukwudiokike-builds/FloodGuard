export const AREAS = [
  "Marian Road",
  "Watt Market",
  "8 Miles",
  "Atimbo",
  "Goldie",
  "Calabar South",
  "Etta Agbor",
] as const;

export type Area = (typeof AREAS)[number];
export type RiskLevel = "high" | "medium" | "low";

export interface AreaData {
  /** How blocked the drainage is, 0-100. */
  drainageBlocked: number;
  /** Rain expected tomorrow, in millimetres. */
  rainfallMm: number;
  pastFloods: number;
  lastFlood: string | null;
  socialPosts: number;
  /** Overall flood risk, 0-100. */
  riskPercent: number;
  advice: string;
}

export const AREA_DATA: Record<Area, AreaData> = {
  "Marian Road": {
    drainageBlocked: 85,
    rainfallMm: 48,
    pastFloods: 3,
    lastFlood: "Oct 2025",
    socialPosts: 5,
    riskPercent: 92,
    advice: "Move valuables to higher ground and avoid Marian Road tomorrow.",
  },
  "Watt Market": {
    drainageBlocked: 78,
    rainfallMm: 48,
    pastFloods: 2,
    lastFlood: "Sep 2025",
    socialPosts: 4,
    riskPercent: 88,
    advice: "Traders should lift goods off the floor and close early if heavy rain starts.",
  },
  "8 Miles": {
    drainageBlocked: 45,
    rainfallMm: 48,
    pastFloods: 1,
    lastFlood: "Jul 2024",
    socialPosts: 1,
    riskPercent: 54,
    advice: "Clear rubbish from the gutter near you and keep an eye on the water level.",
  },
  Atimbo: {
    drainageBlocked: 72,
    rainfallMm: 35,
    pastFloods: 2,
    lastFlood: "Aug 2025",
    socialPosts: 3,
    riskPercent: 76,
    advice: "Keep important things off the floor and plan another route for tomorrow.",
  },
  Goldie: {
    drainageBlocked: 15,
    rainfallMm: 10,
    pastFloods: 0,
    lastFlood: null,
    socialPosts: 0,
    riskPercent: 18,
    advice: "No action needed now. Keep the drainage clean so it stays this way.",
  },
  "Calabar South": {
    drainageBlocked: 25,
    rainfallMm: 12,
    pastFloods: 1,
    lastFlood: "Jun 2024",
    socialPosts: 1,
    riskPercent: 30,
    advice: "You are safe for now. Check again if the rain gets heavy.",
  },
  "Etta Agbor": {
    drainageBlocked: 60,
    rainfallMm: 35,
    pastFloods: 1,
    lastFlood: "Sep 2024",
    socialPosts: 2,
    riskPercent: 62,
    advice: "Clear the gutters on your street today and watch the water level when it rains.",
  },
};

export function isArea(value: string): value is Area {
  return (AREAS as readonly string[]).includes(value);
}

/** 70% and above is high, 40% and above is medium, anything lower is low. */
export function riskLevel(percent: number): RiskLevel {
  if (percent >= 70) return "high";
  if (percent >= 40) return "medium";
  return "low";
}

export const RISK_HEADLINE: Record<RiskLevel, string> = {
  high: "HIGH RISK - Flood Likely in Next 24 Hours",
  medium: "MEDIUM RISK - Watch Out",
  low: "LOW RISK - Safe For Now",
};

export function rainfallLabel(mm: number): string {
  if (mm >= 40) return "Heavy";
  if (mm >= 20) return "Moderate";
  return "Light";
}
