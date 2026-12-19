import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

type Mail = { to: string; subject: string; text: string };

/**
 * Sends one plain-text email with the first provider that is configured:
 *   1. Gmail (GMAIL_USER + GMAIL_APP_PASSWORD): free, delivers to any address.
 *   2. Resend (RESEND_API_KEY): delivers to any address once a domain is verified.
 *   3. Neither (local dev only): prints the email in the terminal.
 */
export async function sendEmail(mail: Mail) {
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) return sendGmail(mail);
  if (process.env.RESEND_API_KEY) return sendResend(mail);
  if (process.env.VERCEL) throw new Error("No email provider set in Vercel → Settings → Environment Variables");
  console.log(`\n[email → ${mail.to}] ${mail.subject}\n${mail.text}\n`);
}

let gmail: Transporter | undefined;
async function sendGmail({ to, subject, text }: Mail) {
  const user = process.env.GMAIL_USER!.trim();
  gmail ??= nodemailer.createTransport({
    service: "gmail",
    // App passwords are shown with spaces; Gmail wants them without.
    auth: { user, pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s+/g, "") },
  });
  try {
    await gmail.sendMail({ from: `"AIS Tracker" <${user}>`, to, subject, text });
  } catch (e) {
    throw new Error(`Email failed (Gmail): ${(e as Error).message}`);
  }
}

async function sendResend({ to, subject, text }: Mail) {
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
  if (!res.ok) throw new Error(`Email failed (Resend ${res.status}): ${await res.text()}`);
}
