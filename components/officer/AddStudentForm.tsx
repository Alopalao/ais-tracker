"use client";
import { useActionState } from "react";
import { addStudent } from "@/lib/actions/students";
import { GENDERS, MAJORS, SCHOOL_YEARS } from "@/lib/constants";
import { Field, Input, Select } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** Officer-side registration: the same details a student gives at the door, plus Paid. */
export function AddStudentForm() {
  const [state, action] = useActionState(addStudent, null);
  const v = state?.values ?? {};
  return (
    // Remount with the typed values after an error: React's post-action reset would clear the dropdowns.
    <form key={JSON.stringify(v)} action={action} className="max-w-lg space-y-4 rounded-card border border-line bg-white p-5">
      <Field label="Full name" htmlFor="full_name">
        <Input id="full_name" name="full_name" autoComplete="off" required defaultValue={v.full_name} />
      </Field>
      <Field label="FIU email" htmlFor="fiu_email" hint="They sign in with this email. Signing in confirms it.">
        <Input id="fiu_email" name="fiu_email" type="email" autoComplete="off" placeholder="student@fiu.edu" required defaultValue={v.fiu_email} />
      </Field>
      <Field label="Phone (optional)" htmlFor="phone">
        <Input id="phone" name="phone" type="tel" autoComplete="off" defaultValue={v.phone} />
      </Field>
      <Field label="Major" htmlFor="major">
        <Select id="major" name="major" options={MAJORS} placeholder="Choose a major" required defaultValue={v.major ?? ""} />
      </Field>
      <Field label="School year" htmlFor="school_year">
        <Select id="school_year" name="school_year" options={SCHOOL_YEARS} placeholder="Choose a year" required defaultValue={v.school_year ?? ""} />
      </Field>
      <Field label="Gender (optional)" htmlFor="gender">
        <Select id="gender" name="gender" options={GENDERS} placeholder="Skip" defaultValue={v.gender ?? ""} />
      </Field>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" name="paid" className="size-4" /> Paid member
      </label>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Adding…">Add student</SubmitButton>
    </form>
  );
}
