import "server-only";
import { db, must } from "./db";
import { newCode, sha256 } from "./crypto";
import { sendEmail } from "./email";

export type CodePurpose = "student" | "officer" | "confirm";

const TTL_MIN = 10;
const CONFIRM_TTL_MIN = 60 * 24;
const MAX_ATTEMPTS = 5;
const hash = (email: string, purpose: CodePurpose, code: string) => sha256(`${purpose}:${email}:${code}`);

const MESSAGES: Record<CodePurpose, (code: string) => { subject: string; text: string }> = {
  student: (code) => ({
    subject: `Your AIS sign-in code: ${code}`,
    text: `Your AIS Tracker sign-in code is ${code}.\n\nIt expires in ${TTL_MIN} minutes. If you didn't ask for it, ignore this email.`,
  }),
  officer: (code) => ({
    subject: `Your AIS officer code: ${code}`,
    text: `Your AIS Tracker officer code is ${code}.\n\nIt expires in ${TTL_MIN} minutes. If you didn't ask for it, ignore this email.`,
  }),
  confirm: (code) => ({
    subject: `Welcome to AIS: confirm your email (${code})`,
    text: `You're registered with AIS and checked in.\n\nTo confirm this is your email, open AIS Tracker on your phone and enter this code on your home page: ${code}\n\nAIS uses your details to track attendance and benefits. Only AIS officers can see them. Reply any time to ask us to delete them.`,
  }),
};

export async function issueCode(email: string, purpose: CodePurpose) {
  const code = newCode();
  const ttl = purpose === "confirm" ? CONFIRM_TTL_MIN : TTL_MIN;
  // Older unused codes for this email stop working.
  await db().from("login_codes").update({ used_at: new Date().toISOString() })
    .eq("email", email).eq("purpose", purpose).is("used_at", null);
  must(await db().from("login_codes").insert({
    email, purpose, code_hash: hash(email, purpose, code),
    expires_at: new Date(Date.now() + ttl * 60_000).toISOString(),
  }));
  await sendEmail({ to: email, ...MESSAGES[purpose](code) });
}

/** True once for a valid code; wrong guesses count toward a limit. */
export async function verifyCode(email: string, purpose: CodePurpose, code: string) {
  const rows = must(await db().from("login_codes").select("id, code_hash, attempts, expires_at")
    .eq("email", email).eq("purpose", purpose).is("used_at", null)
    .order("created_at", { ascending: false }).limit(1));
  const row = rows?.[0];
  if (!row || new Date(row.expires_at) < new Date() || row.attempts >= MAX_ATTEMPTS) return false;
  if (row.code_hash !== hash(email, purpose, code.trim())) {
    await db().from("login_codes").update({ attempts: row.attempts + 1 }).eq("id", row.id);
    return false;
  }
  must(await db().from("login_codes").update({ used_at: new Date().toISOString() }).eq("id", row.id));
  return true;
}
