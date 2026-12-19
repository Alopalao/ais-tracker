import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

// Reports which Supabase project and key type the deployment uses. Never returns the key itself.
function keyType(k: string) {
  if (!k) return "missing";
  if (k.startsWith("sb_secret_")) return "secret (correct)";
  if (k.startsWith("sb_publishable_")) return "publishable (WRONG: use the secret key)";
  try {
    const role = JSON.parse(Buffer.from(k.split(".")[1], "base64url").toString()).role;
    return role === "service_role" ? "legacy service_role (correct)" : `legacy ${role} (WRONG: use the secret key)`;
  } catch {
    return "unrecognized";
  }
}

export async function GET() {
  const url = (process.env.SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const out: Record<string, unknown> = {
    supabase_project: url.replace(/^https?:\/\//, "").split(".")[0] || "missing",
    url_looks_right: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url),
    key_type: keyType(key),
    email_provider: process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD
      ? `gmail (${process.env.GMAIL_USER.trim()})`
      : process.env.RESEND_API_KEY ? "resend" : "NONE",
    email_from: process.env.EMAIL_FROM || "(default)",
    allowed_domains: process.env.ALLOWED_EMAIL_DOMAINS || "(default fiu.edu)",
    commit: (process.env.VERCEL_GIT_COMMIT_SHA || "local").slice(0, 7),
  };
  if (url && key) {
    const { error } = await createClient(url, key, { auth: { persistSession: false } })
      .from("events").select("id").limit(1);
    out.database = error ? `ERROR: ${error.message}` : "ok";
  }
  return NextResponse.json(out);
}
