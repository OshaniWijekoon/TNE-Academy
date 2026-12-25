import { NextResponse } from "next/server";
import {
  clearLegacyTeacherCookie,
  clearUserSessionCookie,
  createUserSessionCookie,
  getCurrentSession,
  verifyPin,
} from "@/lib/auth";
import { readAcademyData } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentSession();
  return NextResponse.json({
    authenticated: session?.role === "teacher",
    user: session,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const pin = String((body as { pin?: string }).pin ?? "").trim();
  if (!pin) {
    return NextResponse.json({ error: "Please enter the teacher code" }, { status: 400 });
  }

  const data = await readAcademyData();
  if (!verifyPin(pin, data.teacherPin)) {
    return NextResponse.json({ error: "Incorrect code. Please try again." }, { status: 401 });
  }

  const teacherAccount = data.users.find((u) => u.role === "teacher");
  const sessionUser = {
    userId: teacherAccount?.id || "user-teacher-default",
    role: "teacher" as const,
    fullName: teacherAccount?.fullName || "TNE Academy Teacher",
    email: teacherAccount?.email || "teacher@tneacademy.com",
  };

  const response = NextResponse.json({ authenticated: true, user: sessionUser });
  response.cookies.set(createUserSessionCookie(sessionUser, true));
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(clearUserSessionCookie());
  response.cookies.set(clearLegacyTeacherCookie());
  return response;
}
