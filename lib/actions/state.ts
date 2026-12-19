// Shared shape for useActionState forms.
export type FormState = {
  error?: string; ok?: boolean; message?: string; email?: string; sent?: boolean;
  /** What was typed, sent back on an error: React resets a form after an action, and these refill it. */
  values?: Record<string, string>;
} | null;

/** Only same-site paths are allowed as a redirect target after sign-in. */
export function safeNext(next: unknown, fallback = "/") {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}

/** NFC tag ids pass through the check-in flow; keep them to a short, safe charset. */
export const safeTag = (tag: unknown) => (typeof tag === "string" && /^[\w-]{1,64}$/.test(tag) ? tag : "");
export const checkinPath = (tag: string) => (tag ? `/checkin?tag=${encodeURIComponent(tag)}` : "/checkin");
