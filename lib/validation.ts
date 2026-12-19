// Input validation for every server action (zod).
import { z } from "zod";
import { AUDIENCES, EVENT_TYPES, GENDERS, MAJORS, QUESTION_MAX, SCHOOL_YEARS } from "./constants";

const trimmed = z.string().trim();
const optionalText = (max: number) =>
  trimmed.max(max).transform((v) => (v === "" ? null : v)).nullable();

export function allowedDomains() {
  return (process.env.ALLOWED_EMAIL_DOMAINS || "fiu.edu")
    .split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
}
export const domainHint = () => allowedDomains().map((d) => `@${d}`).join(" or ");

export const memberEmail = trimmed.toLowerCase()
  .pipe(z.email({ error: "Enter your FIU email." }))
  .refine((e) => allowedDomains().includes(e.split("@")[1]), { error: () => `Use your ${domainHint()} email.` });

export const anyEmail = trimmed.toLowerCase().pipe(z.email({ error: "Enter a valid email." }));

export const code6 = trimmed.regex(/^\d{6}$/, { error: "Enter the 6-digit code." });

export const registerSchema = z.object({
  full_name: trimmed.min(2, { error: "Enter your full name." }).max(100),
  fiu_email: memberEmail,
  phone: optionalText(30),
  major: z.enum(MAJORS, { error: "Pick your major." }),
  school_year: z.enum(SCHOOL_YEARS, { error: "Pick your school year." }),
  gender: z.union([z.enum(GENDERS), z.literal("").transform(() => null)]).nullable(),
});

export const profileSchema = z.object({
  major: z.enum(MAJORS, { error: "Pick your major." }),
  school_year: z.enum(SCHOOL_YEARS, { error: "Pick your school year." }),
});

export const questionSchema = z.object({
  event_id: z.uuid(),
  body: trimmed.min(1, { error: "Write a question first." })
    .max(QUESTION_MAX, { error: `Keep it under ${QUESTION_MAX} characters.` }),
});

const localDateTime = trimmed.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, { error: "Pick a date and time." });
const intOrNull = trimmed.transform((v) => (v === "" ? null : Number(v)))
  .pipe(z.number().int().positive({ error: "Capacity must be a positive number." }).nullable());

export const eventSchema = z.object({
  title: trimmed.min(1, { error: "Enter a title." }).max(150),
  type: z.enum(EVENT_TYPES, { error: "Pick a type." }),
  audience: z.enum(AUDIENCES, { error: "Pick an audience." }),
  starts_at: localDateTime,
  ends_at: localDateTime,
  checkin_opens_at: z.union([localDateTime, z.literal("")]),
  room: optionalText(100),
  points: trimmed.transform((v) => (v === "" ? 0 : Number(v))).pipe(z.number().int().min(0, { error: "Points can't be negative." }).max(100)),
  capacity: intOrNull,
  presenter_name: optionalText(100),
  public_description: optionalText(4000),
  private_notes: optionalText(4000),
});

/** First error message of a failed parse, for showing under a form. */
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Check the form and try again.";

/** Plain object from FormData (string fields only; files are read separately). */
export function formFields(form: FormData, keys: readonly string[]) {
  return Object.fromEntries(keys.map((k) => [k, typeof form.get(k) === "string" ? (form.get(k) as string) : ""]));
}
