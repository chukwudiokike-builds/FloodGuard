import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PasswordResetForm } from "@/components/PasswordResetForm";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () =>
    pageHead(
      "Reset Password | FloodGuard AI",
      "Choose a new password using your FloodGuard recovery link.",
    ),
  component: ResetPasswordPage,
});
function ResetPasswordPage() {
  const queryClient = useQueryClient();
  const { data: recovery } = useQuery({
    queryKey: ["password-recovery"],
    queryFn: () => false,
    enabled: false,
  });
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    let active = true;
    const fromLink = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        if (fromLink && data.user) queryClient.setQueryData(["password-recovery"], true);
        setChecked(true);
      })
      .catch(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [queryClient]);
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Reset Your Password</h1>
      <div className="mt-6">
        {recovery ? (
          <PasswordResetForm ready />
        ) : !checked ? (
          <p role="status">Checking your reset link...</p>
        ) : (
          <>
            <p role="alert" className="text-muted-foreground">
              Open the password reset link from your email. If it has expired or was already used,
              request a new one.
            </p>
            <Link
              to="/forgot-password"
              className="mt-4 inline-block font-bold text-primary underline"
            >
              Request a New Reset Link
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
