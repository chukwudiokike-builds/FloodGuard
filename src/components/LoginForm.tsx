import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { supabase } from "@/integrations/supabase/client";
import { loginRedirect, type Portal } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

import { bigButton, fieldInput, fieldLabel } from "./form-styles";

/** Email and password login. Where the account lands depends on its role, not on this form. */
export function LoginForm({ portal }: { portal: Portal }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (result.error) {
      const code = result.error.code;
      setError(
        code === "email_not_confirmed"
          ? "Please confirm your email first. Open the link we sent to your inbox."
          : code === "invalid_credentials"
            ? "Wrong email or password."
            : "We could not log you in. Please try again.",
      );
      setBusy(false);
      return;
    }
    try {
      const session = await queryClient.fetchQuery(portalSessionQuery);
      if (!session) throw new Error("No session after login");
      await navigate({ to: loginRedirect(portal, session.role), replace: true });
    } catch (cause) {
      console.error(cause);
      setError("We could not log you in. Please try again.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="login-email" className={fieldLabel}>
          Email
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={fieldInput}
        />
      </div>
      <div>
        <label htmlFor="login-password" className={fieldLabel}>
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={fieldInput}
        />
      </div>
      {error && (
        <p role="alert" className="text-base font-semibold text-destructive">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={bigButton}>
        {busy ? "Logging in..." : portal === "authority" ? "Authority Login" : "Login"}
      </button>
      <div className="flex flex-col gap-3 text-base font-bold text-primary underline">
        <Link to="/forgot-password">Forgot password?</Link>
        <Link to="/resend-confirmation">Resend confirmation email</Link>
      </div>
    </form>
  );
}
