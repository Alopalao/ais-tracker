"use client";
import Link from "next/link";
import { useActionState } from "react";
import { registerAndCheckIn, registerOnly } from "@/lib/actions/member-auth";
import { checkinPath } from "@/lib/actions/state";
import { GENDERS, MAJORS, PRIVACY_LINE, SCHOOL_YEARS } from "@/lib/constants";
import { Field, Input, Select } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

/**
 * The one registration form. "checkin": first tap while an event is open, registers and checks in.
 * "register": the Register page, or a tag tapped outside event hours; registers only.
 */
export function FirstTimeForm({ tag = "", mode = "checkin" }: { tag?: string; mode?: "checkin" | "register" }) {
  const checkIn = mode === "checkin";
  const [state, action] = useActionState(checkIn ? registerAndCheckIn : registerOnly, null);
  const v = state?.values ?? {};
  const signInHref = checkIn ? `/signin?next=${encodeURIComponent(checkinPath(tag))}` : "/signin";
  return (
    // Remount with the typed values after an error: React's post-action reset would clear the dropdowns.
    <form key={JSON.stringify(v)} action={action} className="space-y-4 rounded-card border border-line bg-white p-5">
      <div>
        <h2 className="text-lg font-semibold">{checkIn ? "First time here?" : "Join AIS"}</h2>
        <p className="text-sm text-muted">
          {checkIn ? "Fill this in once. Next time, just tap and you're in." : "Fill this in once. At events, just tap the AIS tag and you're checked in."}
        </p>
      </div>
      <input type="hidden" name="tag" value={tag} />
      <Field label="Full name" htmlFor="full_name">
        <Input id="full_name" name="full_name" autoComplete="name" required defaultValue={v.full_name} />
      </Field>
      <Field label="FIU email" htmlFor="fiu_email">
        <Input id="fiu_email" name="fiu_email" type="email" inputMode="email" autoComplete="email" placeholder="you@fiu.edu" required defaultValue={v.fiu_email} />
      </Field>
      <Field label="Phone (optional)" htmlFor="phone">
        <Input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} />
      </Field>
      <Field label="Major" htmlFor="major">
        <Select id="major" name="major" options={MAJORS} placeholder="Choose your major" required defaultValue={v.major ?? ""} />
      </Field>
      <Field label="School year" htmlFor="school_year">
        <Select id="school_year" name="school_year" options={SCHOOL_YEARS} placeholder="Choose your year" required defaultValue={v.school_year ?? ""} />
      </Field>
      <Field label="Gender (optional)" htmlFor="gender">
        <Select id="gender" name="gender" options={GENDERS} placeholder="Skip" defaultValue={v.gender ?? ""} />
      </Field>
      <p className="text-xs text-muted">{PRIVACY_LINE}</p>
      <FormMessage state={state} />
      {checkIn
        ? <SubmitButton full pendingLabel="Checking you in…">Check me in</SubmitButton>
        : <SubmitButton full pendingLabel="Registering…">Register</SubmitButton>}
      <p className="text-center text-sm">
        <Link href={signInHref}>Already a member? Sign in with your FIU email</Link>
      </p>
    </form>
  );
}
