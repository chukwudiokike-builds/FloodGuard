import { createFileRoute, redirect } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/LoginForm";
import { pageHead } from "@/lib/page-head";
import { loginRedirect } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

export const Route = createFileRoute("/authority/login")({
  ssr: false,
  head: () => ({
    meta: [
      ...pageHead(
        "Authority Login | FloodGuard Authority Portal",
        "Login for government and environmental agencies only.",
      ).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(portalSessionQuery);
    if (session) throw redirect({ to: loginRedirect("authority", session.role) });
  },
  component: AuthorityLoginPage,
});

function AuthorityLoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-md border-2 border-authority bg-card p-6">
        <ShieldCheck className="size-12 text-authority" aria-hidden="true" />
        <h1 className="mt-3 font-display text-2xl font-bold text-foreground">
          FloodGuard Authority Portal
        </h1>
        <p className="mt-1 text-base font-semibold text-muted-foreground">
          For Government & Environmental Agencies Only
        </p>
        <div className="mt-6">
          <LoginForm portal="authority" />
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          There is no signup here. Authority accounts are approved by the FloodGuard administrator.
        </p>
      </div>
    </div>
  );
}
