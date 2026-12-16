import { Link } from "@tanstack/react-router";

import { Logo } from "./Logo";

const navLink =
  "flex-auto whitespace-nowrap rounded-lg px-2 py-2.5 text-center text-sm font-semibold text-primary-foreground/85 transition-colors hover:bg-primary-foreground/15 sm:px-3 lg:flex-none";
const navActive = { className: "bg-primary-foreground/20 text-primary-foreground" };

export function SiteHeader() {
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
          <Link to="/report" className={navLink} activeProps={navActive}>
            Report Drainage
          </Link>
          <Link to="/check" className={navLink} activeProps={navActive}>
            Check Flood Risk
          </Link>
          <Link to="/authority" className={navLink} activeProps={navActive}>
            Authority Dashboard
          </Link>
          <Link to="/dashboard" className={navLink} activeProps={navActive}>
            My Dashboard
          </Link>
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
