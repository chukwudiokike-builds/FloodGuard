import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { bigButton, fieldInput, fieldLabel } from "./form-styles";

/** Auth responses deliberately do not reveal whether an address has an account. */
export function EmailRequestForm({
  kind,
  initialEmail = "",
}: {
  kind: "reset" | "confirmation";
  initialEmail?: string;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSent(false);
    try {
      const address = email.trim();
      const result =
        kind === "reset"
          ? await supabase.auth.resetPasswordForEmail(address, {
              redirectTo: `${window.location.origin}/reset-password`,
            })
          : await supabase.auth.resend({
              type: "signup",
              email: address,
              options: { emailRedirectTo: `${window.location.origin}/login` },
            });
      if (result.error) {
        setError(
          result.error.status === 429
            ? "Too many requests. Please wait before trying again."
            : "We could not send the email. Please try again.",
        );
      } else setSent(true);
    } catch {
      setError("We could not send the email. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor={`request-${kind}-email`} className={fieldLabel}>
          Email
        </label>
        <input
          id={`request-${kind}-email`}
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setSent(false);
          }}
          className={fieldInput}
        />
      </div>
      {sent && (
        <p role="status" className="rounded-xl bg-accent p-4 text-base text-foreground">
          {kind === "reset"
            ? "If this email has an account, a password reset link will arrive shortly. Check your inbox and spam folder."
            : "If this account still needs confirmation, a new link will arrive shortly. Check your inbox and spam folder."}
        </p>
      )}
      {error && (
        <p role="alert" className="font-semibold text-destructive">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy || sent} className={bigButton}>
        {busy
          ? "Sending..."
          : kind === "reset"
            ? "Send Password Reset Link"
            : "Resend Confirmation Email"}
      </button>
    </form>
  );
}
