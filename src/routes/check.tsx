import { createFileRoute, redirect } from "@tanstack/react-router";

// Old address of the Check Flood Risk page.
export const Route = createFileRoute("/check")({
  beforeLoad: () => {
    throw redirect({ to: "/check-risk", replace: true });
  },
});
