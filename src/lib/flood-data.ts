/** Every road in the Area dropdown, in the owner's order. */
export const ROADS: readonly string[] = [
  "Marian Road",
  "Watt Market",
  "Murtala Mohammed Highway",
  "Ndidem Usang Iso Road",
  "Atimbo Road",
  "Goldie Street",
  "Eta Agbor Road",
  "8 Miles",
  "Calabar Road",
  "Target Road",
  "Parliamentary Road",
  "State Housing Estate Road",
  "MCC Road",
  "Ikot Effanga Mkpa Road",
  "Ekpo Abasi Road",
  "Barracks Road",
  "Effio-Ette Road",
  "Atekong Drive",
  "Bassey Duke Street",
  "Ekorinim Road",
  "Big Qua Town Road",
  "Anantigha Road",
  "Henshaw Town Road",
  "Hawkins Road",
  "Mayne Avenue",
  "Bogobiri Street",
  "Chamley Street",
  "Calabar South Road",
  "Jebs Road",
  "Akim Road",
  "Ediba Road",
  "Esuk Utan Road",
  "IBB Way",
  "Diamond Hill Road",
  "University of Calabar Road",
  "Cross River University Road",
  "Satellite Town Road",
  "Eburutu Road",
  "Akpabuyo Road",
  "Odukpani Road",
  "Ikot Omin Road",
  "Ikot Ansa Road",
  "Ikot Ishie Road",
  "Ikot Enebong Road",
  "New Airport Road",
  "Old Airport Road",
  "Army Junction Road",
  "Federal Housing Estate Road",
  "Ekorinim 2 Road",
  "Asari Eso Layout Road",
  "Spring Road",
  "Palm Street",
  "Atakpa Street",
  "Bayside Road",
  "Marina Road",
  "Beach Road",
  "Nelson Mandela Street",
  "Uwanse Road",
  "Eyo Edem Street",
];

export const ROAD_NAME_MAX = 60;

/** Map position (latitude, longitude) of the roads found on OpenStreetMap. Other roads have no pin yet. */
export const ROAD_LOCATIONS: Record<string, readonly [number, number]> = {
  "Marian Road": [4.95246, 8.3316],
  "Murtala Mohammed Highway": [4.97694, 8.33149],
  "Calabar Road": [4.96545, 8.32629],
  "Target Road": [4.95274, 8.32231],
  "MCC Road": [4.98764, 8.33333],
  "Ekorinim Road": [4.99897, 8.32409],
  "Mayne Avenue": [4.94818, 8.33042],
};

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

/** Roads with figures from the owner's brief. Every other road gets demo figures from areaData. */
export const AREA_DATA: Record<string, AreaData> = {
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
  "Atimbo Road": {
    drainageBlocked: 72,
    rainfallMm: 35,
    pastFloods: 2,
    lastFlood: "Aug 2025",
    socialPosts: 3,
    riskPercent: 76,
    advice: "Keep important things off the floor and plan another route for tomorrow.",
  },
  "Goldie Street": {
    drainageBlocked: 15,
    rainfallMm: 10,
    pastFloods: 0,
    lastFlood: null,
    socialPosts: 0,
    riskPercent: 18,
    advice: "No action needed now. Keep the drainage clean so it stays this way.",
  },
  "Calabar South Road": {
    drainageBlocked: 25,
    rainfallMm: 12,
    pastFloods: 1,
    lastFlood: "Jun 2024",
    socialPosts: 1,
    riskPercent: 30,
    advice: "You are safe for now. Check again if the rain gets heavy.",
  },
  "Eta Agbor Road": {
    drainageBlocked: 60,
    rainfallMm: 35,
    pastFloods: 1,
    lastFlood: "Sep 2024",
    socialPosts: 2,
    riskPercent: 62,
    advice: "Clear the gutters on your street today and watch the water level when it rains.",
  },
};

/**
 * Tidies a road name the user picked or typed. A listed road comes back in its
 * listed spelling; an empty name comes back as null.
 */
export function cleanRoadName(value: string): string | null {
  const name = value.trim().replace(/\s+/g, " ").slice(0, ROAD_NAME_MAX).trim();
  if (!name) return null;
  return ROADS.find((road) => road.toLowerCase() === name.toLowerCase()) ?? name;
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

const DEMO_RAINFALL = [10, 12, 35, 48];
const DEMO_LAST_FLOOD = ["Jun 2024", "Sep 2024", "Aug 2025", "Oct 2025"];
const DEMO_ADVICE: Record<RiskLevel, string> = {
  high: "Move valuables to higher ground and plan another route for tomorrow.",
  medium: "Clear the gutters on your street today and watch the water level when it rains.",
  low: "You are safe for now. Keep the drainage clean and check again if the rain gets heavy.",
};

function nameNumber(name: string): number {
  let h = 2166136261;
  for (const char of name.toLowerCase()) {
    h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  }
  return h >>> 0;
}

/** Made-up demo figures for a road with none of its own. The same road always gets the same figures. */
function demoFigures(road: string): AreaData {
  const n = nameNumber(road);
  const drainageBlocked = 10 + (n % 81);
  const rainfallMm = DEMO_RAINFALL[(n >>> 8) % DEMO_RAINFALL.length] ?? 10;
  const pastFloods = (n >>> 12) % 4;
  const socialPosts = (n >>> 16) % 6;
  const riskPercent = Math.round(
    0.45 * drainageBlocked +
      0.25 * Math.min(100, (rainfallMm / 60) * 100) +
      0.15 * (pastFloods / 3) * 100 +
      0.15 * (socialPosts / 5) * 100,
  );
  return {
    drainageBlocked,
    rainfallMm,
    pastFloods,
    lastFlood:
      pastFloods > 0 ? (DEMO_LAST_FLOOD[(n >>> 20) % DEMO_LAST_FLOOD.length] ?? null) : null,
    socialPosts,
    riskPercent,
    advice: DEMO_ADVICE[riskLevel(riskPercent)],
  };
}

/** Flood figures for any road: the brief's figures when it has them, demo figures otherwise. */
export function areaData(road: string): AreaData {
  return AREA_DATA[road] ?? demoFigures(road);
}
