"use server";
import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/site";
import { db, must } from "@/lib/db";
import { issueCode, verifyCode } from "@/lib/codes";
import { sendEmail } from "@/lib/email";
import { newToken, sha256 } from "@/lib/crypto";
import { MAJORS, YEARS, GENDERS } from "@/lib/options";
import {
  startStudentSession, startOfficerSession, endStudentSession, endOfficerSession,
} from "@/lib/session";

const clean = (v) => String(v ?? "").trim();
const normEmail = (v) => clean(v).toLowerCase();
const allowedDomains = () =>
  (process.env.ALLOWED_EMAIL_DOMAINS || "fiu.edu").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
const emailOk = (e) => /^[^@\s]+@[^@\s]+$/.test(e) && allowedDomains().includes(e.split("@")[1]);

/* ---------- Members ---------- */

export async function registerAction(_prev, form) {
  const slug = clean(form.get("slug"));
  const input = {
    name: clean(form.get("name")),
    email: normEmail(form.get("email")),
    phone: clean(form.get("phone")) || null,
    major: clean(form.get("major")),
    school_year: clean(form.get("school_year")),
    gender: clean(form.get("gender")) || null,
  };
  if (!input.name) return { error: "Please enter your name." };
  if (!emailOk(input.email)) return { error: `Use your ${allowedDomains().map((d) => "@" + d).join(" or ")} email.` };
  if (!MAJORS.includes(input.major)) return { error: "Pick your major." };
  if (!YEARS.includes(input.school_year)) return { error: "Pick your school year." };
  if (input.gender && !GENDERS.includes(input.gender)) input.gender = null;

  const confirmToken = newToken();
  const { data: student, error } = await db().from("students")
    .insert({ ...input, confirm_token_hash: sha256(confirmToken) }).select().single();
  if (error?.code === "23505") {
    return { error: "That email is already registered. Use “I already registered” below to get a code.", existing: true };
  }
  if (error) throw new Error(error.message);

  await startStudentSession(student.id);

  // Confirm the email afterwards, so nobody waits at the door. A failed send must not block check-in.
  try {
    const url = `${await siteUrl()}/confirm?token=${confirmToken}`;
    await sendEmail({
      to: student.email,
      subject: "Welcome to AIS — confirm your email",
      text: `Hi ${student.name},\n\nYou're registered with AIS and checked in. Confirm this is your email:\n${url}\n\nAIS uses your details to track attendance and benefits. Only AIS officers can see them. Reply any time to ask us to delete them.`,
    });
  } catch (e) {
    console.error("Welcome email failed:", e.message);
  }
  redirect(`/e/${encodeURIComponent(slug)}`);
}

export async function studentSendCodeAction(_prev, form) {
  const email = normEmail(form.get("email"));
  if (!emailOk(email)) return { error: `Use your ${allowedDomains().map((d) => "@" + d).join(" or ")} email.` };
  const found = must(await db().from("students").select("id").eq("email", email).maybeSingle());
  if (!found) return { error: "We don't have that email yet. Fill in the form instead." };
  try {
    await issueCode(email, "student");
  } catch (e) {
    return { error: "We couldn't send the email. Ask an officer to check you in." };
  }
  return { sent: true, email };
}

export async function studentVerifyAction(_prev, form) {
  const email = normEmail(form.get("email"));
  const slug = clean(form.get("slug"));
  if (!(await verifyCode(email, "student", clean(form.get("code"))))) {
    return { sent: true, email, error: "That code is wrong or expired." };
  }
  const s = must(await db().from("students").select("id").eq("email", email).single());
  await startStudentSession(s.id);
  redirect(slug ? `/e/${encodeURIComponent(slug)}` : "/me");
}

export async function studentSignOutAction() {
  await endStudentSession();
  redirect("/");
}

/* ---------- Officers ---------- */

export async function officerSendCodeAction(_prev, form) {
  const email = normEmail(form.get("email"));
  const o = must(await db().from("officers").select("id, active").eq("email", email).maybeSingle());
  // Same answer either way, so the form doesn't reveal who is an officer.
  if (o?.active) {
    try {
      await issueCode(email, "officer");
    } catch (e) {
      return { error: "Email failed to send: " + e.message };
    }
  }
  return { sent: true, email };
}

export async function officerVerifyAction(_prev, form) {
  const email = normEmail(form.get("email"));
  if (!(await verifyCode(email, "officer", clean(form.get("code"))))) {
    return { sent: true, email, error: "That code is wrong or expired." };
  }
  const o = must(await db().from("officers").select("id, active").eq("email", email).maybeSingle());
  if (!o?.active) return { sent: true, email, error: "This account is not active." };
  await startOfficerSession(o.id);
  redirect("/admin");
}

export async function officerSignOutAction() {
  await endOfficerSession();
  redirect("/admin/login");
}
