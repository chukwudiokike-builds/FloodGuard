import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { Camera, ImageUp } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { AnalysisLoading } from "@/components/AnalysisLoading";
import { bigButton, bigButtonOutline, fieldInput, fieldLabel } from "@/components/form-styles";
import { ResultCard } from "@/components/ResultCard";
import { RoadPicker } from "@/components/RoadPicker";
import { useAnalysis } from "@/hooks/use-analysis";
import { useSubmittedReports } from "@/hooks/use-submitted-reports";
import { cleanRoadName } from "@/lib/flood-data";

const title = "Report a Blocked Drainage | FloodGuard AI";
const description =
  "Send a photo of a blocked drainage in Calabar and get the flood risk for that area straight away.";

export const Route = createFileRoute("/report")({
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
  component: ReportPage,
});

function ReportPage() {
  const hydrated = useHydrated();
  const { stage, start, reset } = useAnalysis();
  const { addReport } = useSubmittedReports();
  const [area, setArea] = useState("");
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoMissing, setPhotoMissing] = useState(false);
  const cameraInput = useRef<HTMLInputElement>(null);
  const uploadInput = useRef<HTMLInputElement>(null);
  // Photos of sent reports stay alive so the dashboards can show them.
  const sentPhotos = useRef(new Set<string>());

  useEffect(
    () => () => {
      if (photoUrl && !sentPhotos.current.has(photoUrl)) URL.revokeObjectURL(photoUrl);
    },
    [photoUrl],
  );

  const onPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUrl(URL.createObjectURL(file));
    setPhotoMissing(false);
    e.target.value = "";
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!photoUrl) {
      setPhotoMissing(true);
      return;
    }
    const road = cleanRoadName(area);
    if (!road) return;
    sentPhotos.current.add(photoUrl);
    addReport(road, photoUrl);
    start(road);
  };

  const startOver = () => {
    setArea("");
    setDescription("");
    setPhotoUrl(null);
    reset();
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground">Report a Blocked Drainage</h1>

      {stage.name === "form" && (
        <form onSubmit={onSubmit} className="mt-6 space-y-6">
          <div>
            <p className={fieldLabel}>Photo of the drainage</p>
            {photoUrl && (
              <img
                src={photoUrl}
                alt="Your drainage photo"
                className="mb-3 aspect-video w-full rounded-xl border border-border object-cover"
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => cameraInput.current?.click()}
                className={`${bigButtonOutline} text-base`}
              >
                <Camera className="size-5 shrink-0" aria-hidden="true" />
                Take photo
              </button>
              <button
                type="button"
                onClick={() => uploadInput.current?.click()}
                className={`${bigButtonOutline} text-base`}
              >
                <ImageUp className="size-5 shrink-0" aria-hidden="true" />
                Upload photo
              </button>
            </div>
            <input
              ref={cameraInput}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={onPhoto}
              className="hidden"
              aria-label="Take photo of drainage"
            />
            <input
              ref={uploadInput}
              type="file"
              accept="image/*"
              onChange={onPhoto}
              className="hidden"
              aria-label="Upload photo of drainage"
            />
            {photoMissing && (
              <p role="alert" className="mt-2 text-base font-semibold text-destructive">
                Please add a photo of the drainage first.
              </p>
            )}
          </div>

          <RoadPicker value={area} onChange={setArea} />

          <div>
            <label htmlFor="description" className={fieldLabel}>
              Short description
            </label>
            <textarea
              id="description"
              rows={3}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What do you see?"
              className={fieldInput}
            />
          </div>

          <button type="submit" disabled={!hydrated} className={bigButton}>
            Submit Report & Check Flood Risk
          </button>
        </form>
      )}

      {stage.name === "loading" && (
        <div className="mt-6">
          <AnalysisLoading message="AI is analysing your photo and checking rainfall, past floods, and community posts for your area..." />
        </div>
      )}

      {stage.name === "result" && (
        <div className="mt-6">
          <ResultCard area={stage.area} page="report" onReset={startOver} />
        </div>
      )}
    </div>
  );
}
