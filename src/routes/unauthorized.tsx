import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";

import { bigButton, bigButtonOutline } from "@/components/form-styles";

export const Route = createFileRoute("/unauthorized")({
  head: () => ({
    meta: [
      { title: "Access Denied | FloodGuard AI" },
      { name: "description", content: "This page is for authorities only." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <ShieldAlert className="mx-auto size-16 text-risk-high" aria-hidden="true" />
      <h1 className="mt-4 font-display text-3xl font-bold text-foreground">
        Access Denied - Authority Only
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">
        That page is for government and environmental agencies. Your account is a resident account.
      </p>
      <div className="mt-8 grid gap-3">
        <Link to="/dashboard" className={bigButton}>
          Go to My Dashboard
        </Link>
        <Link to="/" className={bigButtonOutline}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}
