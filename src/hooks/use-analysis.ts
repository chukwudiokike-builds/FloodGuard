import { useEffect, useRef, useState } from "react";

import type { Area } from "@/lib/flood-data";

type Stage = { name: "form" } | { name: "loading" } | { name: "result"; area: Area };

const ANALYSIS_MS = 2500;

/** Form -> loading -> result flow shared by the report and check pages. */
export function useAnalysis() {
  const [stage, setStage] = useState<Stage>({ name: "form" });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const start = (area: Area) => {
    setStage({ name: "loading" });
    window.scrollTo({ top: 0 });
    timer.current = setTimeout(() => setStage({ name: "result", area }), ANALYSIS_MS);
  };
  const reset = () => {
    setStage({ name: "form" });
    window.scrollTo({ top: 0 });
  };

  return { stage, start, reset };
}
