import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";

import { smallButton } from "./form-styles";

export function PageError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold text-foreground">This page did not load</h1>
      <p className="mt-2 text-base text-muted-foreground">
        Please check your connection and try again.
      </p>
      <button
        type="button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
        className={`${smallButton} mt-6`}
      >
        Try again
      </button>
    </div>
  );
}
