"use client";
import { useActionState, useState } from "react";
import { registerAction, studentSendCodeAction, studentVerifyAction } from "@/app/actions";

export default function JoinForms({ slug, majors, years, genders }) {
  const [mode, setMode] = useState("register");
  return mode === "register" ? (
    <Register slug={slug} majors={majors} years={years} genders={genders} onSignIn={() => setMode("code")} />
  ) : (
    <CodeSignIn slug={slug} onBack={() => setMode("register")} />
  );
}

function Register({ slug, majors, years, genders, onSignIn }) {
  const [state, action, pending] = useActionState(registerAction, null);
  return (
    <form action={action} className="card">
      <h2 style={{ marginTop: 0 }}>First time here?</h2>
      <p className="muted small">Fill this in once. Next time, just scan and you're in.</p>
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="name">Full name</label>
      <input id="name" name="name" autoComplete="name" required />
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@fiu.edu" required />
      <label htmlFor="phone">Phone (optional)</label>
      <input id="phone" name="phone" type="tel" autoComplete="tel" />
      <label htmlFor="major">Major</label>
      <select id="major" name="major" required defaultValue="">
        <option value="" disabled>Choose…</option>
        {majors.map((m) => <option key={m}>{m}</option>)}
      </select>
      <label htmlFor="school_year">School year</label>
      <select id="school_year" name="school_year" required defaultValue="">
        <option value="" disabled>Choose…</option>
        {years.map((y) => <option key={y}>{y}</option>)}
      </select>
      <label htmlFor="gender">Gender (optional)</label>
      <select id="gender" name="gender" defaultValue="">
        <option value="">—</option>
        {genders.map((g) => <option key={g}>{g}</option>)}
      </select>
      <p className="small muted">AIS uses this to track attendance and benefits. Only AIS officers can see it. Ask us any time to delete it.</p>
      {state?.error && <p className="error">{state.error}</p>}
      <button className="full" disabled={pending}>{pending ? "Checking you in…" : "Check me in"}</button>
      <p className="small" style={{ textAlign: "center" }}>
        <button type="button" className="link" onClick={onSignIn}>I already registered (new phone)</button>
      </p>
    </form>
  );
}

export function CodeSignIn({ slug, onBack }) {
  const [sendState, send, sending] = useActionState(studentSendCodeAction, null);
  const [verifyState, verify, verifying] = useActionState(studentVerifyAction, null);
  const email = verifyState?.email || sendState?.email;

  if (!sendState?.sent) {
    return (
      <form key="send" action={send} className="card">
        <h2 style={{ marginTop: 0 }}>Welcome back</h2>
        <p className="muted small">We'll email you a 6-digit code.</p>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        {sendState?.error && <p className="error">{sendState.error}</p>}
        <button className="full" disabled={sending}>{sending ? "Sending…" : "Email me a code"}</button>
        {onBack && <p className="small" style={{ textAlign: "center" }}><button type="button" className="link" onClick={onBack}>Back to the form</button></p>}
      </form>
    );
  }
  return (
    <form key="verify" action={verify} className="card">
      <h2 style={{ marginTop: 0 }}>Check your email</h2>
      <p className="muted small">We sent a code to {email}.</p>
      <input type="hidden" name="email" value={email || ""} />
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="code">6-digit code</label>
      <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required />
      {verifyState?.error && <p className="error">{verifyState.error}</p>}
      <button className="full" disabled={verifying}>{verifying ? "Checking…" : "Sign in and check in"}</button>
    </form>
  );
}
