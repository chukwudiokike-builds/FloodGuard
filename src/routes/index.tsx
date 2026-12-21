import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { Camera, CloudRain, History, MessageCircle } from "lucide-react";

import { bigButton, bigButtonOutline } from "@/components/form-styles";
import { isAuthorityRole } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

const title = "FloodGuard AI | Know Your Flood Risk Before It Rains";
const description =
  "Flood risk for Calabar, Nigeria. Report a blocked drainage or check your area before the rain comes.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const sources = [
  { icon: Camera, label: "Drainage photos" },
  { icon: CloudRain, label: "Rainfall data" },
  { icon: History, label: "Past flood history" },
  { icon: MessageCircle, label: "Social media posts" },
];

function Index() {
  const hydrated = useHydrated();
  const { data: session } = useQuery({ ...portalSessionQuery, enabled: hydrated });

  return (
    <div className="mx-auto max-w-3xl px-4">
      <section className="py-12 text-center sm:py-20">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-6xl">
          Know Your Flood Risk <span className="text-primary">Before It Rains</span>
        </h1>
        <div className="mx-auto mt-8 grid max-w-md gap-3">
          {!session && (
            <>
              <Link to="/login" className={bigButton}>
                I am a Resident - Login / Signup
              </Link>
              <Link to="/authority/login" className={bigButtonOutline}>
                I am an Authority - Authority Login
              </Link>
            </>
          )}
          {session && !isAuthorityRole(session.role) && (
            <>
              <Link to="/report" className={bigButton}>
                Report Blocked Drainage
              </Link>
              <Link to="/check-risk" className={bigButtonOutline}>
                Check Flood Risk In My Area
              </Link>
            </>
          )}
          {session && isAuthorityRole(session.role) && (
            <Link to="/authority" className={bigButton}>
              Go to Authority Dashboard
            </Link>
          )}
        </div>
      </section>

      <section className="mb-12 rounded-2xl bg-secondary p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-foreground">How it works</h2>
        <p className="mt-2 text-lg text-muted-foreground">
          We predict floods using drainage photos, rainfall data, past flood history, and social
          media posts.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {sources.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-2 rounded-xl bg-background p-4 text-center"
            >
              <Icon className="size-7 text-primary" aria-hidden="true" />
              <span className="text-sm font-semibold text-foreground">{label}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
