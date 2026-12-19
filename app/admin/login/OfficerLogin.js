"use client";
import { useActionState } from "react";
import { officerSendCodeAction, officerVerifyAction } from "@/app/actions";

export default function OfficerLogin() {
  const [sendState, send, sending] = useActionState(officerSendCodeAction, null);
  const [verifyState, verify, verifying] = useActionState(officerVerifyAction, null);
  const email = verifyState?.email || sendState?.email;

  if (!sendState?.sent) {
    return (
      <form key="send" action={send} className="card">
        <label htmlFor="email">Officer email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        {sendState?.error && <p className="error">{sendState.error}</p>}
        <button className="full" disabled={sending}>{sending ? "Sending…" : "Email me a code"}</button>
      </form>
    );
  }
  return (
    <form key="verify" action={verify} className="card">
      <p className="muted small">If {email} is an active officer, a code is on its way.</p>
      <input type="hidden" name="email" value={email || ""} />
      <label htmlFor="code">6-digit code</label>
      <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required />
      {verifyState?.error && <p className="error">{verifyState.error}</p>}
      <button className="full" disabled={verifying}>{verifying ? "Checking…" : "Sign in"}</button>
    </form>
  );
}
