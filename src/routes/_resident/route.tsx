import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { PageError } from "@/components/PageError";
import { portalRedirect } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

// Every resident page sits under this gate: one resident login opens all of them.
export const Route = createFileRoute("/_resident")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(portalSessionQuery);
    const to = portalRedirect("resident", session?.role ?? null);
    if (to || !session) throw redirect({ to: to ?? "/login" });
    return { session };
  },
  component: () => <Outlet />,
  errorComponent: PageError,
});
