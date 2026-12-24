import { createFileRoute, Link } from "@tanstack/react-router";
import { EmailRequestForm } from "@/components/EmailRequestForm";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/resend-confirmation")({
  ssr: false,
  head: () =>
    pageHead(
      "Confirm Your Email | FloodGuard AI",
      "Request a new confirmation email for your FloodGuard account.",
    ),
  component: ResendConfirmationPage,
});
function ResendConfirmationPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Confirm Your Email</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Already signed up but missing the email? Request a new link below. You must confirm your
        email before logging in.
      </p>
      <div className="mt-6">
        <EmailRequestForm kind="confirmation" />
      </div>
      <div className="mt-6 flex flex-wrap gap-4 font-bold text-primary underline">
        <Link to="/login">Resident Login</Link>
        <Link to="/authority/login">Authority Login</Link>
      </div>
    </div>
  );
}
