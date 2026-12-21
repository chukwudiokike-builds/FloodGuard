import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { PageError } from "@/components/PageError";
import { portalRedirect } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

// Every authority page sits under this gate. The backend also refuses the data to anyone else.
export const Route = createFileRoute("/_authority")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(portalSessionQuery);
    const to = portalRedirect("authority", session?.role ?? null);
    if (to || !session) throw redirect({ to: to ?? "/authority/login" });
    return { session };
  },
  component: () => <Outlet />,
  errorComponent: PageError,
});
