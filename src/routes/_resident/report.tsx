import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Camera, ImageUp } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { AnalysisLoading } from "@/components/AnalysisLoading";
import { bigButton, bigButtonOutline, fieldInput, fieldLabel } from "@/components/form-styles";
import { ResultCard } from "@/components/ResultCard";
import { RoadPicker } from "@/components/RoadPicker";
import { useAnalysis } from "@/hooks/use-analysis";
import { cleanRoadName } from "@/lib/flood-data";
import { pageHead } from "@/lib/page-head";
import { createReport } from "@/lib/reports-data";

export const Route = createFileRoute("/_resident/report")({
  head: () =>
    pageHead(
      "Report a Blocked Drainage | FloodGuard AI",
      "Send a photo of a blocked drainage in Calabar and get the flood risk for that area straight away.",
    ),
  component: ReportPage,
});

function ReportPage() {
  const { session } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { stage, start, reset } = useAnalysis();
  const [area, setArea] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoMissing, setPhotoMissing] = useState(false);
  const cameraInput = useRef<HTMLInputElement>(null);
  const uploadInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const send = useMutation({
    mutationFn: createReport,
    onSuccess: (_, sent) => {
      void queryClient.invalidateQueries({ queryKey: ["my-reports"] });
      start(sent.area);
    },
  });

  const onPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    setPhotoMissing(false);
    e.target.value = "";
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!photo) {
      setPhotoMissing(true);
      return;
    }
    const road = cleanRoadName(area);
    if (!road) return;
    send.mutate({ userId: session.userId, area: road, description: description.trim(), photo });
  };

  const startOver = () => {
    setArea("");
    setDescription("");
    setPhoto(null);
    send.reset();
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

          {send.isError && (
            <p role="alert" className="text-base font-semibold text-destructive">
              Your report was not sent. Please check your connection and try again.
            </p>
          )}
          <button type="submit" disabled={send.isPending} className={bigButton}>
            {send.isPending ? "Sending report..." : "Submit Report & Check Flood Risk"}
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
          <ResultCard area={stage.area} page="report" onReset={startOver} userId={session.userId} />
        </div>
      )}
    </div>
  );
}
