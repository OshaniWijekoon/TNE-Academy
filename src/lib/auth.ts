import crypto from "node:crypto";
import { cookies } from "next/headers";
import { readAcademyData } from "./store";

export const SESSION_COOKIE_NAME = "tne_teacher_session";

function computeSessionToken(teacherPin: string): string {
  const secret = process.env.SESSION_SECRET || "tne-academy-local-secret-v1";
  return crypto
    .createHmac("sha256", `${secret}:${teacherPin}`)
    .update("tne-teacher-authenticated-v1")
    .digest("hex");
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash("sha256").update(value).digest();
}

export function verifyPin(input: string, expected: string): boolean {
  const a = sha256Digest(input);
  const b = sha256Digest(expected);
  return crypto.timingSafeEqual(a, b);
}

export function createSessionCookieOptions(teacherPin: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: computeSessionToken(teacherPin),
    httpOnly: true,
    sameSite: "lax" as const,
    secure: Boolean(process.env.VERCEL),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function clearSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: Boolean(process.env.VERCEL),
    path: "/",
    maxAge: 0,
  };
}

export function verifySessionToken(token: string | undefined, teacherPin: string): boolean {
  if (!token) return false;
  const expected = computeSessionToken(teacherPin);
  const a = sha256Digest(token);
  const b = sha256Digest(expected);
  return crypto.timingSafeEqual(a, b);
}

export async function isTeacherAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;
  const data = await readAcademyData();
  return verifySessionToken(token, data.teacherPin);
}
