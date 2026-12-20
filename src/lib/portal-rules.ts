export type Role = "user" | "authority" | "admin";
export type Portal = "resident" | "authority";

export function isAuthorityRole(role: Role): boolean {
  return role === "authority" || role === "admin";
}

/** The strongest role an account holds. An account with no role counts as a resident. */
export function topRole(roles: readonly string[]): Role {
  if (roles.includes("admin")) return "admin";
  if (roles.includes("authority")) return "authority";
  return "user";
}

/**
 * Where to send someone who opens a page of `portal`; null lets them in.
 * `role` is null for a signed-out visitor.
 */
export function portalRedirect(
  portal: Portal,
  role: Role | null,
): "/login" | "/authority/login" | "/unauthorized" | "/authority" | null {
  if (portal === "resident") {
    if (!role) return "/login";
    return isAuthorityRole(role) ? "/authority" : null;
  }
  if (!role) return "/authority/login";
  return isAuthorityRole(role) ? null : "/unauthorized";
}

/** Where a signed-in account goes from the login page of `portal`. */
export function loginRedirect(
  portal: Portal,
  role: Role,
): "/dashboard" | "/authority" | "/unauthorized" {
  if (isAuthorityRole(role)) return "/authority";
  return portal === "resident" ? "/dashboard" : "/unauthorized";
}
