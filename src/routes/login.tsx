import { createFileRoute, Link, redirect } from "@tanstack/react-router";

import { LoginForm } from "@/components/LoginForm";
import { pageHead } from "@/lib/page-head";
import { loginRedirect } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () =>
    pageHead(
      "Resident Login | FloodGuard AI",
      "Log in to FloodGuard AI to report a blocked drainage, check flood risk and see your reports.",
    ),
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(portalSessionQuery);
    if (session) throw redirect({ to: loginRedirect("resident", session.role) });
  },
  component: LoginPage,
});

function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Resident Login</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Log in once to report a drainage, check flood risk and see your dashboard.
      </p>
      <div className="mt-6">
        <LoginForm portal="resident" />
      </div>
      <p className="mt-6 text-center text-base text-muted-foreground">
        New here?{" "}
        <Link to="/signup" className="font-bold text-primary underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
