import "server-only";
import nodemailer from "nodemailer";

/**
 * Sends one plain-text email. Picks the first provider that is configured:
 *   1. Gmail (GMAIL_USER + GMAIL_APP_PASSWORD) — free, delivers to any address.
 *   2. Resend (RESEND_API_KEY) — delivers to any address once a domain is verified.
 *   3. Neither (local dev only) — prints the email in the terminal.
 */
export async function sendEmail({ to, subject, text }) {
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) return sendGmail({ to, subject, text });
  if (process.env.RESEND_API_KEY) return sendResend({ to, subject, text });
  if (process.env.VERCEL) throw new Error("No email provider set in Vercel → Settings → Environment Variables");
  console.log(`\n[email → ${to}] ${subject}\n${text}\n`);
}

let gmail;
async function sendGmail({ to, subject, text }) {
  const user = process.env.GMAIL_USER.trim();
  gmail ??= nodemailer.createTransport({
    service: "gmail",
    // App passwords are shown with spaces; Gmail wants them without.
    auth: { user, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s+/g, "") },
  });
  try {
    await gmail.sendMail({ from: `"AIS Tracker" <${user}>`, to, subject, text });
  } catch (e) {
    console.error("Gmail error", e.message);
    throw new Error(`Email failed (Gmail): ${e.message}`);
  }
}

async function sendResend({ to, subject, text }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "AIS Tracker <onboarding@resend.dev>",
      to: [to],
      subject,
      text,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error("Resend error", res.status, body);
    throw new Error(`Email failed (${res.status}): ${body}`);
  }
}
