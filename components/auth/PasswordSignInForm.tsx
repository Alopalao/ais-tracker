"use client";
import { useActionState } from "react";
import { passwordSignIn } from "@/lib/actions/auth";
import { Field, Input } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** Email + password, for accounts that were given a password (demo / tester logins). */
export function PasswordSignInForm({ next }: { next: string }) {
  const [state, action] = useActionState(passwordSignIn, null);
  return (
    <form action={action} className="space-y-4 rounded-card border border-line bg-white p-5">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" htmlFor="pw-email">
        <Input id="pw-email" name="email" type="email" inputMode="email" autoComplete="username" required defaultValue={state?.email} key={state?.email} />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <FormMessage state={state} />
      <SubmitButton full pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
