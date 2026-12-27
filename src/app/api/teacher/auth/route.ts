import { NextResponse } from "next/server";
import {
  clearLegacyTeacherCookie,
  clearUserSessionCookie,
  getCurrentSession,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentSession();
  return NextResponse.json({
    authenticated: session?.role === "teacher",
    user: session,
  });
}

export async function POST() {
  return NextResponse.json(
    { error: "Please sign in with your teacher email and password at /login." },
    { status: 410 }
  );
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(clearUserSessionCookie());
  response.cookies.set(clearLegacyTeacherCookie());
  return response;
}
