import { NextResponse } from "next/server";
import { createUserSessionCookie, verifyPin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import {
  createUserAccount,
  findUserByEmail,
  formatBackendError,
  readAcademyData,
} from "@/lib/store";
import type { SessionUser, UserAccount, UserRole } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const payload = body as {
    role?: UserRole;
    fullName?: string;
    email?: string;
    password?: string;
    gradeId?: number | string;
    teacherCode?: string;
    rememberMe?: boolean;
  };

  const role: UserRole = payload.role === "teacher" ? "teacher" : "student";
  const fullName = String(payload.fullName ?? "").trim().slice(0, 80);
  const email = String(payload.email ?? "").trim().toLowerCase().slice(0, 120);
  const password = String(payload.password ?? "");
  const rememberMe = Boolean(payload.rememberMe);

  if (fullName.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters long." },
      { status: 400 }
    );
  }

  try {
    let gradeId: number | undefined;
    if (role === "student") {
      const parsedGrade = Number(payload.gradeId);
      if (!Number.isInteger(parsedGrade) || parsedGrade < 1 || parsedGrade > 11) {
        return NextResponse.json(
          { error: "Please choose your grade (Grade 1 to Grade 11)." },
          { status: 400 }
        );
      }
      gradeId = parsedGrade;
    } else {
      const teacherCode = String(payload.teacherCode ?? "").trim();
      const academy = await readAcademyData();
      if (!teacherCode || !verifyPin(teacherCode, academy.teacherPin)) {
        return NextResponse.json(
          { error: "Incorrect Teacher Access Code. Ask the academy admin for the code." },
          { status: 403 }
        );
      }
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      role,
      fullName,
      email,
      passwordHash: hashPassword(password),
      gradeId,
      createdAt: new Date().toISOString(),
    };

    await createUserAccount(newUser);

    const sessionUser: SessionUser = {
      userId: newUser.id,
      role: newUser.role,
      fullName: newUser.fullName,
      email: newUser.email,
      gradeId: newUser.gradeId,
    };

    const response = NextResponse.json({ ok: true, user: sessionUser }, { status: 201 });
    response.cookies.set(createUserSessionCookie(sessionUser, rememberMe));
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: formatBackendError(err) },
      { status: 503 }
    );
  }
}
