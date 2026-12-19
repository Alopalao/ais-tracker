"use client";
import { sendOfficerCode, verifyOfficerCode } from "@/lib/actions/officer-auth";
import { CodeSignInForm } from "./CodeSignInForm";

export function OfficerSignIn() {
  return (
    <CodeSignInForm
      sendAction={sendOfficerCode}
      verifyAction={verifyOfficerCode}
      emailLabel="Officer email"
      sentNote={(email) => `If ${email} is an active officer, a code is on its way.`}
    />
  );
}
