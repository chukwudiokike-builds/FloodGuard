import { queryOptions } from "@tanstack/react-query";

import eightMilesPhoto from "@/assets/drain-8-miles.jpg.asset.json";
import atimboPhoto from "@/assets/drain-atimbo.jpg.asset.json";
import goldiePhoto from "@/assets/drain-goldie.jpg.asset.json";
import marianRoadPhoto from "@/assets/drain-marian-road.jpg.asset.json";
import wattMarketPhoto from "@/assets/drain-watt-market.jpg.asset.json";
import { supabase } from "@/integrations/supabase/client";

import {
  isReportStatus,
  startOfToday,
  startOfWeek,
  type Report,
  type ReportStatus,
} from "./reports";

/** Saved reports, watched areas and alerts. The backend decides who may read or change each row. */

const PHOTO_BUCKET = "drain-photos";
const SAMPLE_PHOTOS: Record<string, string> = {
  goldie: goldiePhoto.url,
  "8-miles": eightMilesPhoto.url,
  "marian-road": marianRoadPhoto.url,
  atimbo: atimboPhoto.url,
  "watt-market": wattMarketPhoto.url,
};

interface ReportRow {
  id: string;
  area: string;
  description: string;
  status: string;
  photo_path: string | null;
  sample_photo: string | null;
  assigned_team: string | null;
  created_at: string;
  cleared_at: string | null;
  reporter?: { full_name: string; email: string } | null;
}

async function toReports(rows: ReportRow[]): Promise<Report[]> {
  const paths = rows.flatMap((row) => (row.photo_path ? [row.photo_path] : []));
  const links = new Map<string, string>();
  if (paths.length > 0) {
    const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 3600);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) links.set(item.path, item.signedUrl);
    }
  }
  return rows.map((row) => ({
    id: row.id,
    area: row.area,
    description: row.description,
    status: isReportStatus(row.status) ? row.status : "Pending",
    photo: row.photo_path
      ? (links.get(row.photo_path) ?? null)
      : (row.sample_photo && SAMPLE_PHOTOS[row.sample_photo]) || null,
    assignedTeam: row.assigned_team,
    createdAt: row.created_at,
    clearedAt: row.cleared_at,
    reporter: row.reporter ? { name: row.reporter.full_name, email: row.reporter.email } : null,
  }));
}

export async function fetchMyReports(userId: string): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, area, description, status, photo_path, sample_photo, assigned_team, created_at, cleared_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return toReports(data);
}

/** Every report with who sent it. The backend returns these rows to authorities only. */
export async function fetchAllReports(): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, area, description, status, photo_path, sample_photo, assigned_team, created_at, cleared_at, reporter:profiles(full_name, email)",
    )
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return toReports(data);
}

export async function fetchReportCounts(now = new Date()) {
  const [today, clearedThisWeek, pending] = await Promise.all([
    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startOfToday(now).toISOString()),
    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "Cleared")
      .gte("cleared_at", startOfWeek(now).toISOString()),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "Pending"),
  ]);
  const failed = today.error ?? clearedThisWeek.error ?? pending.error;
  if (failed) throw failed;
  return {
    today: today.count ?? 0,
    clearedThisWeek: clearedThisWeek.count ?? 0,
    pending: pending.count ?? 0,
  };
}

export async function createReport(input: {
  userId: string;
  area: string;
  description: string;
  photo: File;
}): Promise<void> {
  const ext = (input.photo.name.split(".").pop() ?? "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5);
  const path = `${input.userId}/${crypto.randomUUID()}.${ext || "jpg"}`;
  const upload = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, input.photo, { contentType: input.photo.type || "image/jpeg" });
  if (upload.error) throw upload.error;
  const { error } = await supabase
    .from("reports")
    .insert({ area: input.area, description: input.description, photo_path: path });
  if (error) throw error;
}

export async function updateReport(
  id: string,
  change: { status?: ReportStatus; assigned_team?: string | null },
): Promise<void> {
  const { data, error } = await supabase.from("reports").update(change).eq("id", id).select("id");
  if (error) throw error;
  if (data.length === 0) throw new Error("You are not allowed to change this report.");
}

export interface WatchedArea {
  id: string;
  area: string;
  alertOn: boolean;
}

export async function fetchWatchedAreas(userId: string): Promise<WatchedArea[]> {
  const { data, error } = await supabase
    .from("watched_areas")
    .select("id, area, alert_on")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data.map((row) => ({ id: row.id, area: row.area, alertOn: row.alert_on }));
}

export async function watchArea(area: string): Promise<void> {
  const { error } = await supabase.from("watched_areas").insert({ area });
  // 23505: this area is already on the list, which is what the user wanted.
  if (error && error.code !== "23505") throw error;
}

export async function setAreaAlert(id: string, alertOn: boolean): Promise<void> {
  const { error } = await supabase.from("watched_areas").update({ alert_on: alertOn }).eq("id", id);
  if (error) throw error;
}

export async function removeWatchedArea(id: string): Promise<void> {
  const { data, error } = await supabase.from("watched_areas").delete().eq("id", id).select("id");
  if (error) throw error;
  if (data.length === 0) throw new Error("This watched area could not be removed.");
}

export interface FloodAlert {
  id: string;
  area: string;
  message: string;
  createdAt: string;
}

/** Residents get alerts for the areas they watch; authorities get every alert sent. */
export async function fetchAlerts(): Promise<FloodAlert[]> {
  const { data, error } = await supabase
    .from("alerts")
    .select("id, area, message, created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    area: row.area,
    message: row.message,
    createdAt: row.created_at,
  }));
}

export async function sendAlert(area: string, message: string): Promise<void> {
  const { error } = await supabase.from("alerts").insert({ area, message });
  if (error) throw error;
}

export const myReportsQuery = (userId: string) =>
  queryOptions({ queryKey: ["my-reports", userId], queryFn: () => fetchMyReports(userId) });
export const watchedAreasQuery = (userId: string) =>
  queryOptions({ queryKey: ["watched-areas", userId], queryFn: () => fetchWatchedAreas(userId) });
export const alertsQuery = (userId: string) =>
  queryOptions({ queryKey: ["alerts", userId], queryFn: fetchAlerts });
export const allReportsQuery = queryOptions({
  queryKey: ["all-reports"],
  queryFn: fetchAllReports,
});
export const reportCountsQuery = queryOptions({
  queryKey: ["report-counts"],
  queryFn: () => fetchReportCounts(),
});
