"use client";
import { sendMemberCode, verifyMemberCode } from "@/lib/actions/member-auth";
import { CodeSignInForm } from "./CodeSignInForm";

export function MemberSignIn({ next }: { next: string }) {
  return (
    <CodeSignInForm
      sendAction={sendMemberCode}
      verifyAction={verifyMemberCode}
      emailLabel="FIU email"
      emailPlaceholder="you@fiu.edu"
      sentNote={(email) => `We sent a code to ${email}. It expires in 10 minutes.`}
      next={next}
    />
  );
}
