import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import { topRole, type Role } from "./portal-rules";

export interface PortalSession {
  userId: string;
  email: string;
  fullName: string;
  organization: string | null;
  role: Role;
}

/** The signed-in account with its role, read fresh from the backend. Browser only. */
export async function fetchPortalSession(): Promise<PortalSession | null> {
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const [roles, profile] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("profiles").select("full_name, organization").eq("id", user.id).maybeSingle(),
  ]);
  if (roles.error) throw roles.error;
  return {
    userId: user.id,
    email: user.email ?? "",
    fullName: profile.data?.full_name ?? "",
    organization: profile.data?.organization ?? null,
    role: topRole((roles.data ?? []).map((row) => row.role)),
  };
}

export const portalSessionQuery = queryOptions({
  queryKey: ["portal-session"],
  queryFn: fetchPortalSession,
  staleTime: 0,
});
