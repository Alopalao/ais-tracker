"use client";
import { useActionState } from "react";
import { completeProfileAndCheckIn } from "@/lib/actions/profile";
import { MAJORS, SCHOOL_YEARS } from "@/lib/constants";
import { Field, Select } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** For an officer checking in for the first time: the two member fields a check-in records. */
export function CompleteProfileForm({ name, tag }: { name: string; tag: string }) {
  const [state, action] = useActionState(completeProfileAndCheckIn, null);
  return (
    <form action={action} className="space-y-4 rounded-card border border-line bg-white p-5">
      <div>
        <h2 className="text-base font-semibold">One step before your first check-in</h2>
        <p className="text-sm text-muted">Hi {name}, add your major and school year to start earning points.</p>
      </div>
      <input type="hidden" name="tag" value={tag} />
      <Field label="Major" htmlFor="major">
        <Select id="major" name="major" options={MAJORS} placeholder="Choose your major" required defaultValue="" />
      </Field>
      <Field label="School year" htmlFor="school_year">
        <Select id="school_year" name="school_year" options={SCHOOL_YEARS} placeholder="Choose your year" required defaultValue="" />
      </Field>
      <FormMessage state={state} />
      <SubmitButton full pendingLabel="Checking in…">Save and check in</SubmitButton>
    </form>
  );
}
