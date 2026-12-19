"use client";
import { useActionState } from "react";
import { confirmEmail, resendConfirmation } from "@/lib/actions/member-auth";
import { Input } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** Shown on Home until the member enters the code from the welcome email. */
export function ConfirmEmailCard({ email }: { email: string }) {
  const [state, confirm] = useActionState(confirmEmail, null);
  const [resendState, resend] = useActionState(resendConfirmation, null);
  if (state?.ok) return <p role="status" className="rounded-card border border-success/30 bg-success/5 p-4 text-sm font-medium text-success">{state.message}</p>;
  return (
    <section className="space-y-3 rounded-card border border-amber/60 bg-amber/10 p-4">
      <div>
        <h2 className="text-base font-semibold">Confirm your email</h2>
        <p className="text-sm text-muted">Enter the 6-digit code we sent to {email}.</p>
      </div>
      <form action={confirm} className="flex gap-2">
        <label htmlFor="confirm-code" className="sr-only">6-digit code</label>
        <Input id="confirm-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required className="max-w-40" />
        <SubmitButton pendingLabel="Checking…">Confirm</SubmitButton>
      </form>
      <FormMessage state={state} />
      <form action={resend}>
        <SubmitButton variant="ghost" pendingLabel="Sending…" className="-ml-4">Send a new code</SubmitButton>
      </form>
      <FormMessage state={resendState} />
    </section>
  );
}
