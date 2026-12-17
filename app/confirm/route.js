import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sha256 } from "@/lib/crypto";

export async function GET(req) {
  const token = req.nextUrl.searchParams.get("token") || "";
  const { data } = await db().from("students")
    .update({ email_confirmed: true, confirm_token_hash: null })
    .eq("confirm_token_hash", sha256(token)).select("id");
  const ok = token && data?.length;
  return NextResponse.redirect(new URL(ok ? "/me?confirmed=1" : "/me?confirmed=0", req.url));
}
