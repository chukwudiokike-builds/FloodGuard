import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { watchArea, watchedAreasQuery } from "@/lib/reports-data";
import { bigButtonOutline } from "./form-styles";
export function WatchAreaButton({ area, userId }: { area: string; userId: string }) {
  const queryClient = useQueryClient();
  const { data: watched } = useSuspenseQuery(watchedAreasQuery(userId));
  const existing = watched.find((item) => item.area === area);
  const add = useMutation({
    mutationFn: watchArea,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["watched-areas", userId] }),
        queryClient.invalidateQueries({ queryKey: ["alerts", userId] }),
      ]);
    },
  });
  return (
    <div>
      <button
        type="button"
        disabled={!!existing || add.isPending}
        onClick={() => add.mutate(area)}
        className={`${bigButtonOutline} disabled:opacity-60`}
      >
        {existing
          ? "Area Already Watched"
          : add.isPending
            ? "Saving Area..."
            : "Watch This Area for Alerts"}
      </button>
      {existing && (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {existing.alertOn
            ? "This area is on My Watched Areas with alerts on."
            : "This area is already watched. Turn alerts on in My Dashboard."}
        </p>
      )}
      {add.isError && (
        <p role="alert" className="mt-2 font-semibold text-destructive">
          That did not save. Please try again.
        </p>
      )}
    </div>
  );
}
