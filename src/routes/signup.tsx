import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { bigButton, fieldInput, fieldLabel } from "@/components/form-styles";
import { EmailRequestForm } from "@/components/EmailRequestForm";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/page-head";
import { loginRedirect } from "@/lib/portal-rules";
import { portalSessionQuery } from "@/lib/portal-session";

export const Route = createFileRoute("/signup")({
  ssr: false,
  head: () =>
    pageHead(
      "Sign Up | FloodGuard AI",
      "Create a free FloodGuard AI account to report blocked drainages and get flood alerts for your area.",
    ),
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(portalSessionQuery);
    if (session) throw redirect({ to: loginRedirect("resident", session.role) });
  },
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const address = email.trim();
    const result = await supabase.auth.signUp({
      email: address,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: { full_name: name.trim() },
      },
    });
    setBusy(false);
    if (result.error) {
      setError(
        result.error.code === "weak_password"
          ? "Please choose a stronger password."
          : "We could not create your account. Please try again.",
      );
      return;
    }
    // With email confirmation on there is no session yet: the account works after the link is clicked.
    if (result.data.session) await navigate({ to: "/dashboard", replace: true });
    else setSentTo(address);
  };

  if (sentTo) {
    return (
      <div className="mx-auto max-w-md px-4 py-10 text-center">
        <MailCheck className="mx-auto size-14 text-primary" aria-hidden="true" />
        <h1 className="mt-4 font-display text-3xl font-bold text-foreground">Check your email</h1>
        <p role="status" className="mt-3 text-lg text-muted-foreground">
          We sent a link to <strong className="text-foreground">{sentTo}</strong>. Open it to
          confirm your email, then log in.
        </p>
        <Link to="/login" className={`${bigButton} mt-6`}>
          Go to Login
        </Link>
        <div className="mt-6 text-left">
          <EmailRequestForm kind="confirmation" initialEmail={sentTo} />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Create Your Account</h1>
      <p className="mt-2 text-lg text-muted-foreground">Free for every resident.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="signup-name" className={fieldLabel}>
            Full name
          </label>
          <input
            id="signup-name"
            required
            maxLength={80}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldInput}
          />
        </div>
        <div>
          <label htmlFor="signup-email" className={fieldLabel}>
            Email
          </label>
          <input
            id="signup-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldInput}
          />
        </div>
        <div>
          <label htmlFor="signup-password" className={fieldLabel}>
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-describedby="signup-password-hint"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldInput}
          />
          <p id="signup-password-hint" className="mt-1.5 text-sm text-muted-foreground">
            At least 8 characters.
          </p>
        </div>
        {error && (
          <p role="alert" className="text-base font-semibold text-destructive">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={bigButton}>
          {busy ? "Creating account..." : "Sign Up"}
        </button>
      </form>
      <p className="mt-6 text-center text-base text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-bold text-primary underline">
          Login
        </Link>
      </p>
    </div>
  );
}
