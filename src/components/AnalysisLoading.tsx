import { Loader2 } from "lucide-react";

export function AnalysisLoading({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-card"
    >
      <Loader2 className="size-12 animate-spin text-primary" aria-hidden="true" />
      <p className="text-lg font-semibold text-foreground">{message}</p>
    </div>
  );
}
