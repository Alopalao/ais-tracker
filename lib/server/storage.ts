import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";

export type Bucket = "posters" | "presenters";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Public URL for a stored poster or presenter photo (both buckets are public-read). */
export function publicUrl(bucket: Bucket, path: string | null | undefined) {
  if (!path) return null;
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

/** Validates and uploads an image from a form. Returns the stored path, or null if no file was chosen. */
export async function uploadImage(bucket: Bucket, file: FormDataEntryValue | null, prefix: string) {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Images must be JPG, PNG or WebP.");
  if (file.size > MAX_BYTES) throw new Error("Images must be 5 MB or smaller.");
  const path = `${prefix}/${randomUUID()}.${ext}`;
  const { error } = await db().storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}
