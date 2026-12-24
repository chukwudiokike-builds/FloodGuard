import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EmailRequestForm } from "@/components/EmailRequestForm";
import { PasswordResetForm } from "@/components/PasswordResetForm";
import { WatchAreaButton } from "@/components/WatchAreaButton";
import { removeWatchedArea } from "@/lib/reports-data";
const mocks = vi.hoisted(() => ({
  reset: vi.fn(),
  resend: vi.fn(),
  update: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
  remove: vi.fn(),
  eq: vi.fn(),
  select: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { resetPasswordForEmail: mocks.reset, resend: mocks.resend, updateUser: mocks.update },
    from: mocks.from,
  },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.reset.mockResolvedValue({ error: null });
  mocks.resend.mockResolvedValue({ error: null });
  mocks.update.mockResolvedValue({ error: null });
  mocks.from.mockReturnValue({ insert: mocks.insert, delete: mocks.remove });
  mocks.insert.mockResolvedValue({ error: null });
  mocks.remove.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ select: mocks.select });
  mocks.select.mockResolvedValue({ data: [{ id: "own-area" }], error: null });
});
describe("Account basics", () => {
  it("requests a password reset with the public recovery destination", async () => {
    render(<EmailRequestForm kind="reset" />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "resident@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send Password Reset Link" }));
    await waitFor(() =>
      expect(mocks.reset).toHaveBeenCalledWith("resident@example.com", {
        redirectTo: `${window.location.origin}/reset-password`,
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("If this email has an account");
  });
  it("resends signup confirmation without signing the user in", async () => {
    render(<EmailRequestForm kind="confirmation" initialEmail="resident@example.com" />);
    fireEvent.click(screen.getByRole("button", { name: "Resend Confirmation Email" }));
    await waitFor(() =>
      expect(mocks.resend).toHaveBeenCalledWith({
        type: "signup",
        email: "resident@example.com",
        options: { emailRedirectTo: `${window.location.origin}/login` },
      }),
    );
  });
  it("does not allow password changes without a recovery session", () => {
    render(<PasswordResetForm ready={false} />);
    expect(screen.getByRole("button", { name: "Save New Password" })).toBeDisabled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("requires matching passwords", async () => {
    render(<PasswordResetForm ready />);
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "abcdefgh123" } });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "different123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save New Password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("do not match");
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("updates the recovery password without requiring the forgotten password", async () => {
    render(<PasswordResetForm ready />);
    for (const label of ["New password", "Confirm new password"])
      fireEvent.change(screen.getByLabelText(label), { target: { value: "new-password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Save New Password" }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith({ password: "new-password123" }));
    expect(await screen.findByRole("status")).toHaveTextContent("has been changed");
  });
  it("only deletes the chosen watched area and rejects a no-row deletion", async () => {
    await removeWatchedArea("own-area");
    expect(mocks.eq).toHaveBeenCalledWith("id", "own-area");
    mocks.select.mockResolvedValueOnce({ data: [], error: null });
    await expect(removeWatchedArea("someone-elses-area")).rejects.toThrow("could not be removed");
  });
  it("adds the result area with alerts on by default", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    client.setQueryData(["watched-areas", "resident"], []);
    render(
      <QueryClientProvider client={client}>
        <WatchAreaButton userId="resident" area="Marian Road" />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Watch This Area for Alerts" }));
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledWith({ area: "Marian Road" }));
  });
  it("prevents duplicate watches and preserves an existing alerts-off choice", () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    client.setQueryData(
      ["watched-areas", "resident"],
      [{ id: "area", area: "Marian Road", alertOn: false }],
    );
    render(
      <QueryClientProvider client={client}>
        <WatchAreaButton userId="resident" area="Marian Road" />
      </QueryClientProvider>,
    );
    expect(screen.getByRole("button", { name: "Area Already Watched" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Turn alerts on in My Dashboard");
    expect(mocks.insert).not.toHaveBeenCalled();
  });
});
