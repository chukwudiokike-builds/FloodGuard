import { createFileRoute, Link } from "@tanstack/react-router";
import { EmailRequestForm } from "@/components/EmailRequestForm";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () =>
    pageHead(
      "Forgot Password | FloodGuard AI",
      "Request a link to reset your FloodGuard account password.",
    ),
  component: ForgotPasswordPage,
});
function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Forgot Password?</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Enter your account email. We will send a link to choose a new password.
      </p>
      <div className="mt-6">
        <EmailRequestForm kind="reset" />
      </div>
      <div className="mt-6 flex flex-wrap gap-4 font-bold text-primary underline">
        <Link to="/login">Resident Login</Link>
        <Link to="/authority/login">Authority Login</Link>
      </div>
    </div>
  );
}
