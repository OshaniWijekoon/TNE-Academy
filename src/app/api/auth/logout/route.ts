import { NextResponse } from "next/server";
import { clearLegacyTeacherCookie, clearUserSessionCookie } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(clearUserSessionCookie());
  response.cookies.set(clearLegacyTeacherCookie());
  return response;
}
