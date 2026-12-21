import { useQuery } from "@tanstack/react-query";
import { Link, useHydrated, useRouterState } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { useSignOut } from "@/hooks/use-sign-out";
import { isAuthorityRole } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

import { Logo } from "./Logo";

const navLink =
  "flex-auto whitespace-nowrap rounded-lg px-2 py-2.5 text-center text-sm font-semibold text-primary-foreground/85 transition-colors hover:bg-primary-foreground/15 sm:px-3 lg:flex-none";
const navActive = { className: "bg-primary-foreground/20 text-primary-foreground" };
const officialLink =
  "flex-auto whitespace-nowrap rounded-md px-2 py-2.5 text-center text-sm font-semibold text-authority-foreground/85 transition-colors hover:bg-authority-foreground/15 sm:px-3 lg:flex-none";
const officialActive = { className: "bg-authority-foreground/20 text-authority-foreground" };

/** The menu follows who is logged in. Residents never get a link to the authority side. */
export function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const hydrated = useHydrated();
  const { data: session } = useQuery({ ...portalSessionQuery, enabled: hydrated });
  const official = pathname === "/authority" || pathname.startsWith("/authority/");
  const authority = !!session && isAuthorityRole(session.role);
  const signOut = useSignOut(authority ? "/authority/login" : "/login");

  if (official) {
    return (
      <header className="border-b-4 border-risk-medium bg-authority text-authority-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-9 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-tight tracking-tight">
                FloodGuard Authority Portal
              </p>
              <p className="truncate text-sm text-authority-foreground/75">
                {authority
                  ? [session.organization, session.fullName || session.email]
                      .filter(Boolean)
                      .join(" · ")
                  : "Official use only"}
              </p>
            </div>
          </div>
          {authority && (
            <nav aria-label="Authority menu" className="flex flex-wrap gap-1">
              <Link
                to="/authority"
                className={officialLink}
                activeProps={officialActive}
                activeOptions={{ exact: true }}
              >
                Authority Dashboard
              </Link>
              <Link to="/authority/reports" className={officialLink} activeProps={officialActive}>
                All Reports
              </Link>
              <Link to="/authority/alerts" className={officialLink} activeProps={officialActive}>
                Send Alert
              </Link>
              <button type="button" onClick={() => void signOut()} className={officialLink}>
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo className="size-9 shrink-0" />
          <span className="font-display text-xl font-bold tracking-tight">FloodGuard AI</span>
        </Link>
        <nav aria-label="Main menu" className="flex flex-wrap gap-1">
          <Link to="/" className={navLink} activeProps={navActive} activeOptions={{ exact: true }}>
            Home
          </Link>
          {session && !authority && (
            <>
              <Link to="/dashboard" className={navLink} activeProps={navActive}>
                My Dashboard
              </Link>
              <Link to="/report" className={navLink} activeProps={navActive}>
                Report Drainage
              </Link>
              <Link to="/check-risk" className={navLink} activeProps={navActive}>
                Check Risk
              </Link>
            </>
          )}
          {authority && (
            <Link to="/authority" className={navLink} activeProps={navActive}>
              Authority Dashboard
            </Link>
          )}
          {session ? (
            <button type="button" onClick={() => void signOut()} className={navLink}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className={navLink} activeProps={navActive}>
                Login
              </Link>
              <Link to="/signup" className={navLink} activeProps={navActive}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary">
      <div className="mx-auto max-w-3xl px-4 py-6 text-center text-muted-foreground">
        <p className="text-sm">
          FloodGuard 2026 - Built for safer communities. Don't wait for the flood.
        </p>
        <p className="mt-1 text-xs">FloodGuard 2026 © All Rights Reserved</p>
      </div>
    </footer>
  );
}
