import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { bigButton, fieldInput, fieldLabel } from "./form-styles";

export function PasswordResetForm({ ready }: { ready: boolean }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready || busy) return;
    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const result = await supabase.auth.updateUser({ password });
      if (result.error) {
        setError(
          "We could not change your password. Try a stronger password, or request a new reset link.",
        );
        return;
      }
      setDone(true);
    } catch {
      setError("We could not change your password. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  if (done)
    return (
      <div>
        <p role="status" className="rounded-xl bg-accent p-4">
          Your password has been changed.
        </p>
        <Link to="/" className={`${bigButton} mt-5`}>
          Continue to FloodGuard
        </Link>
      </div>
    );
  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="new-password" className={fieldLabel}>
          New password
        </label>
        <input
          id="new-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={fieldInput}
        />
      </div>
      <p className="text-sm text-muted-foreground">At least 8 characters.</p>
      <div>
        <label htmlFor="confirm-password" className={fieldLabel}>
          Confirm new password
        </label>
        <input
          id="confirm-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={fieldInput}
        />
      </div>
      {error && (
        <p role="alert" className="font-semibold text-destructive">
          {error}
        </p>
      )}
      <button type="submit" disabled={!ready || busy} className={bigButton}>
        {busy ? "Saving..." : "Save New Password"}
      </button>
    </form>
  );
}
