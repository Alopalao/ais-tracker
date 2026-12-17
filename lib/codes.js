import "server-only";
import { db, must } from "./db";
import { newCode, sha256 } from "./crypto";
import { sendEmail } from "./email";

const TTL_MIN = 10;
const MAX_ATTEMPTS = 5;
const hash = (email, purpose, code) => sha256(`${purpose}:${email}:${code}`);

export async function issueCode(email, purpose) {
  const code = newCode();
  // Invalidate older unused codes for this email.
  await db().from("login_codes").update({ used_at: new Date().toISOString() })
    .eq("email", email).eq("purpose", purpose).is("used_at", null);
  must(await db().from("login_codes").insert({
    email, purpose, code_hash: hash(email, purpose, code),
    expires_at: new Date(Date.now() + TTL_MIN * 6e4).toISOString(),
  }));
  await sendEmail({
    to: email,
    subject: `Your AIS sign-in code: ${code}`,
    text: `Your AIS Tracker code is ${code}.\n\nIt expires in ${TTL_MIN} minutes. If you didn't ask for it, ignore this email.`,
  });
}

/** Returns true once for a valid code; wrong guesses count toward a limit. */
export async function verifyCode(email, purpose, code) {
  const rows = must(await db().from("login_codes").select("*")
    .eq("email", email).eq("purpose", purpose).is("used_at", null)
    .order("created_at", { ascending: false }).limit(1));
  const row = rows[0];
  if (!row || new Date(row.expires_at) < new Date() || row.attempts >= MAX_ATTEMPTS) return false;
  if (row.code_hash !== hash(email, purpose, code.trim())) {
    await db().from("login_codes").update({ attempts: row.attempts + 1 }).eq("id", row.id);
    return false;
  }
  must(await db().from("login_codes").update({ used_at: new Date().toISOString() }).eq("id", row.id));
  return true;
}
