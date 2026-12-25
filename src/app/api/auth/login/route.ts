import { NextResponse } from "next/server";
import { createUserSessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { findUserByEmail, formatBackendError } from "@/lib/store";
import type { SessionUser } from "@/lib/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const payload = body as {
    email?: string;
    password?: string;
    rememberMe?: boolean;
  };

  const email = String(payload.email ?? "").trim().toLowerCase();
  const password = String(payload.password ?? "");
  const rememberMe = Boolean(payload.rememberMe);

  if (!email || !password) {
    return NextResponse.json(
      { error: "Please enter both your email and password." },
      { status: 400 }
    );
  }

  try {
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Incorrect email or password. Please try again." },
        { status: 401 }
      );
    }

    const sessionUser: SessionUser = {
      userId: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
      gradeId: user.gradeId,
    };

    const response = NextResponse.json({ ok: true, user: sessionUser });
    response.cookies.set(createUserSessionCookie(sessionUser, rememberMe));
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: formatBackendError(err) },
      { status: 503 }
    );
  }
}
