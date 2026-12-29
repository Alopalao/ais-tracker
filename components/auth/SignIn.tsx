"use client";
import { sendSignInCode, verifySignInCode } from "@/lib/actions/auth";
import { CodeSignInForm } from "./CodeSignInForm";

/** The one sign-in for members and officers. */
export function SignIn({ next }: { next: string }) {
  return (
    <CodeSignInForm
      sendAction={sendSignInCode}
      verifyAction={verifySignInCode}
      emailLabel="Email"
      emailPlaceholder="you@fiu.edu"
      sentNote={(email) => `We sent a code to ${email}. It expires in 10 minutes.`}
      next={next}
    />
  );
}
