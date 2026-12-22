import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import { useState, type FormEvent } from "react";

import {
  officialButton,
  officialHeading,
  officialInput,
  officialLabel,
} from "@/components/authority-parts";
import { PageError } from "@/components/PageError";
import { RoadPicker } from "@/components/RoadPicker";
import { cleanRoadName } from "@/lib/flood-data";
import { dateAndTime } from "@/lib/reports";
import { alertsQuery, sendAlert } from "@/lib/reports-data";

const DEFAULT_MESSAGE =
  "Flood warning. Heavy flooding is likely in this area. Move valuables to higher ground and avoid flooded roads.";

export const Route = createFileRoute("/_authority/authority/alerts")({
  validateSearch: (search: Record<string, unknown>): { area?: string } => {
    const area = search["area"];
    return typeof area === "string" && area ? { area: area.slice(0, 60) } : {};
  },
  head: () => ({
    meta: [
      { title: "Send Alert | FloodGuard Authority Portal" },
      { name: "description", content: "Send a flood alert to the residents watching an area." },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(alertsQuery(context.session.userId)),
  component: AlertsPage,
  errorComponent: PageError,
});

function AlertsPage() {
  const { session } = Route.useRouteContext();
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const { data: alerts } = useSuspenseQuery(alertsQuery(session.userId));
  const [area, setArea] = useState(search.area ?? "");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const send = useMutation({
    mutationFn: (input: { area: string; message: string }) =>
      sendAlert(input.area, input.message),
    onSuccess: (_, input) => {
      setSentTo(input.area);
      return queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const road = cleanRoadName(area);
    const text = message.trim();
    if (!road || !text) return;
    setSentTo(null);
    send.mutate({ area: road, message: text });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground">Send Flood Alert to Area</h1>
      <p className="mt-1 text-base text-muted-foreground">
        The alert appears on the dashboard of every resident who watches that area with alerts on.
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-6 space-y-5 rounded-md border border-border bg-card p-4 shadow-card sm:p-6"
      >
        <RoadPicker id="alert-area" label="Area" value={area} onChange={setArea} />
        <div>
          <label htmlFor="alert-message" className={officialLabel}>
            Message
          </label>
          <textarea
            id="alert-message"
            rows={4}
            required
            maxLength={300}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={officialInput}
          />
        </div>
        {send.isError && (
          <p role="alert" className="text-base font-semibold text-destructive">
            The alert was not sent. Please try again.
          </p>
        )}
        {sentTo && (
          <p role="status" className="rounded-md bg-secondary p-3 text-base font-semibold text-foreground">
            Alert sent to {sentTo}.
          </p>
        )}
        <button type="submit" disabled={send.isPending} className={officialButton}>
          <BellRing className="size-4 shrink-0" aria-hidden="true" />
          {send.isPending ? "Sending..." : "Send Flood Alert"}
        </button>
      </form>

      <section aria-labelledby="sent-heading" className="mt-10">
        <h2 id="sent-heading" className={officialHeading}>
          Alerts Sent
        </h2>
        {alerts.length === 0 && (
          <p className="mt-4 rounded-md bg-secondary p-5 text-base text-muted-foreground">
            No alerts sent yet.
          </p>
        )}
        <ul className="mt-4 space-y-3">
          {alerts.map((alert) => (
            <li key={alert.id} className="rounded-md border border-border bg-card p-4">
              <p className="font-bold wrap-break-word text-foreground">{alert.area}</p>
              <p className="mt-1 text-base wrap-break-word text-foreground">{alert.message}</p>
              <p className="mt-1 text-sm text-muted-foreground">{dateAndTime(alert.createdAt)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
