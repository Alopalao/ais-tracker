"use client";
import { useActionState } from "react";
import { updateProfile } from "@/lib/actions/profile";
import { MAJORS, SCHOOL_YEARS } from "@/lib/constants";
import { Field, Input, Select } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** Name and email are read-only; members can change major and school year. */
export function ProfileForm({ fullName, email, major, schoolYear }: { fullName: string; email: string; major: string | null; schoolYear: string | null }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="space-y-4">
      <Field label="Name" htmlFor="name"><Input id="name" value={fullName} disabled readOnly /></Field>
      <Field label="Email" htmlFor="email"><Input id="email" value={email} disabled readOnly /></Field>
      <Field label="Major" htmlFor="major"><Select id="major" name="major" options={MAJORS} placeholder="Choose your major" defaultValue={major ?? ""} required /></Field>
      <Field label="School year" htmlFor="school_year"><Select id="school_year" name="school_year" options={SCHOOL_YEARS} placeholder="Choose your year" defaultValue={schoolYear ?? ""} required /></Field>
      <FormMessage state={state} />
      <SubmitButton full pendingLabel="Saving…">Save</SubmitButton>
    </form>
  );
}
