import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { userDb } from "@/lib/supabase";
import { SITE } from "@/lib/site";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const token_hash = q.get("token_hash"), type = q.get("type") as EmailOtpType | null, code = q.get("code");
  const db = await userDb();
  let ok = false;
  if (token_hash && type) ok = !(await db.auth.verifyOtp({ token_hash, type })).error;
  else if (code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? "/planes" : "/login?error=confirm", SITE.url));
}
