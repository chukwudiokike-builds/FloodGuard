import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AnalysisLoading } from "@/components/AnalysisLoading";
import { bigButton } from "@/components/form-styles";
import { ResultCard } from "@/components/ResultCard";
import { RoadPicker } from "@/components/RoadPicker";
import { useAnalysis } from "@/hooks/use-analysis";
import { cleanRoadName } from "@/lib/flood-data";

const title = "Check Flood Risk In Your Area | FloodGuard AI";
const description =
  "Pick your area in Calabar and see the flood risk from drainage reports, rainfall, past floods and social posts. No photo needed.";

export const Route = createFileRoute("/_resident/check-risk")({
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
  component: CheckPage,
});

function CheckPage() {
  const { session } = Route.useRouteContext();
  const hydrated = useHydrated();
  const { stage, start, reset } = useAnalysis();
  const [area, setArea] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const road = cleanRoadName(area);
    if (road) start(road);
  };
  const startOver = () => {
    setArea("");
    reset();
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground">
        Check Flood Risk In Your Area
      </h1>

      {stage.name === "form" && (
        <>
          <p className="mt-3 text-lg text-muted-foreground">
            No photo needed. We will check existing drainage reports, rainfall, past floods, and
            social posts for your area.
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-6">
            <RoadPicker value={area} onChange={setArea} />
            <button type="submit" disabled={!hydrated} className={bigButton}>
              Check My Flood Risk
            </button>
          </form>
        </>
      )}

      {stage.name === "loading" && (
        <div className="mt-6">
          <AnalysisLoading message="Checking drainage reports, rainfall, past floods, and social posts for your area..." />
        </div>
      )}

      {stage.name === "result" && (
        <div className="mt-6">
          <ResultCard area={stage.area} page="check" onReset={startOver} userId={session.userId} />
        </div>
      )}
    </div>
  );
}
