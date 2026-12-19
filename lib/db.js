import "server-only";
import { createClient } from "@supabase/supabase-js";

let client;
export function db() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
    if (key.startsWith("sb_publishable_")) {
      throw new Error("SUPABASE_SERVICE_ROLE_KEY is the publishable (public) key. Use the secret key (sb_secret_...).");
    }
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}

/** Throw on Supabase errors so bugs don't pass silently. */
export function must({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}
