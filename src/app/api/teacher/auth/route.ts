import { NextResponse } from "next/server";
import {
  clearSessionCookieOptions,
  createSessionCookieOptions,
  isTeacherAuthenticated,
  verifyPin,
} from "@/lib/auth";
import { readAcademyData } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isTeacherAuthenticated();
  return NextResponse.json({ authenticated });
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
    return NextResponse.json({ error: "Please enter the teacher PIN" }, { status: 400 });
  }

  const data = await readAcademyData();
  if (!verifyPin(pin, data.teacherPin)) {
    return NextResponse.json({ error: "Incorrect PIN. Please try again." }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(createSessionCookieOptions(data.teacherPin));
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(clearSessionCookieOptions());
  return response;
}
