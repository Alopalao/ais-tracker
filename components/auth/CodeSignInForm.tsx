"use client";
import { useActionState } from "react";
import type { FormState } from "@/lib/actions/state";
import { Field, Input } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

/** Two steps: email → 6-digit code. */
export function CodeSignInForm({
  sendAction, verifyAction, emailLabel, emailPlaceholder, sentNote, next = "",
}: {
  sendAction: Action; verifyAction: Action; emailLabel: string; emailPlaceholder?: string;
  sentNote: (email: string) => string; next?: string;
}) {
  const [sendState, send] = useActionState(sendAction, null);
  const [verifyState, verify] = useActionState(verifyAction, null);
  const email = verifyState?.email || sendState?.email || "";

  if (!sendState?.sent) {
    return (
      <form key="send" action={send} className="space-y-4 rounded-card border border-line bg-white p-5">
        <input type="hidden" name="next" value={next} />
        <Field label={emailLabel} htmlFor="email">
          <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" placeholder={emailPlaceholder} required />
        </Field>
        <FormMessage state={sendState} />
        <SubmitButton full pendingLabel="Sending…">Email me a code</SubmitButton>
      </form>
    );
  }
  return (
    <form key="verify" action={verify} className="space-y-4 rounded-card border border-line bg-white p-5">
      <p className="text-sm text-muted">{sentNote(email)}</p>
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="next" value={next} />
      <Field label="6-digit code" htmlFor="code">
        <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required autoFocus />
      </Field>
      <FormMessage state={verifyState} />
      <SubmitButton full pendingLabel="Checking…">Sign in</SubmitButton>
    </form>
  );
}
