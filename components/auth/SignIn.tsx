"use client";
import { useState } from "react";
import { sendSignInCode, verifySignInCode } from "@/lib/actions/auth";
import { CodeSignInForm } from "./CodeSignInForm";
import { PasswordSignInForm } from "./PasswordSignInForm";

/** The one sign-in for members and officers: an emailed code, or a password for accounts given one. */
export function SignIn({ next }: { next: string }) {
  const [withPassword, setWithPassword] = useState(false);
  return (
    <div className="space-y-3">
      {withPassword ? (
        <PasswordSignInForm next={next} />
      ) : (
        <CodeSignInForm
          sendAction={sendSignInCode}
          verifyAction={verifySignInCode}
          emailLabel="Email"
          emailPlaceholder="you@fiu.edu"
          sentNote={(email) => `We sent a code to ${email}. It expires in 10 minutes.`}
          next={next}
        />
      )}
      <p className="text-center text-sm">
        <button type="button" onClick={() => setWithPassword(!withPassword)} className="min-h-11 text-navy underline">
          {withPassword ? "Email me a code instead" : "Sign in with a password"}
        </button>
      </p>
    </div>
  );
}
