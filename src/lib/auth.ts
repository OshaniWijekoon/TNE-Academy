import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SessionUser } from "./types";

export const SESSION_COOKIE_NAME = "tne_session";
export const LEGACY_TEACHER_COOKIE_NAME = "tne_teacher_session";

function getSigningSecret(): string {
  return process.env.SESSION_SECRET || "tne-academy-local-secret-v2";
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPin(input: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

interface SignedPayload extends SessionUser {
  exp: number;
}

export function createUserSessionCookie(user: SessionUser, rememberMe: boolean) {
  const ttlSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  const payload: SignedPayload = {
    userId: user.userId,
    role: user.role,
    fullName: user.fullName,
    email: user.email,
    gradeId: user.gradeId,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encoded);
  const token = `${encoded}.${signature}`;

  const baseCookie = {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: Boolean(process.env.VERCEL),
    path: "/",
  };

  // When rememberMe is true, persist cookie for 30 days.
  // When false, omit maxAge so it is a true browser-session cookie (clears when browser closes).
  return rememberMe ? { ...baseCookie, maxAge: ttlSeconds } : baseCookie;
}

export function clearUserSessionCookie() {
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

export function clearLegacyTeacherCookie() {
  return {
    name: LEGACY_TEACHER_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: Boolean(process.env.VERCEL),
    path: "/",
    maxAge: 0,
  };
}

function parseSessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signPayload(encoded);
  if (!safeEqual(signature, expectedSig)) return null;

  try {
    const raw = Buffer.from(encoded, "base64url").toString("utf8");
    const payload = JSON.parse(raw) as Partial<SignedPayload>;
    if (
      !payload.userId ||
      (payload.role !== "student" && payload.role !== "teacher") ||
      !payload.email ||
      !payload.fullName ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role,
      fullName: payload.fullName,
      email: payload.email,
      gradeId: payload.gradeId,
    };
  } catch {
    return null;
  }
}

export async function getCurrentSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return parseSessionToken(token);
}

export async function isTeacherAuthenticated(): Promise<boolean> {
  const session = await getCurrentSession();
  return session?.role === "teacher";
}

export async function getTeacherAuthError(): Promise<{ status: 401 | 403; error: string } | null> {
  const session = await getCurrentSession();
  if (!session) return { status: 401, error: "Please sign in as a teacher." };
  if (session.role !== "teacher") return { status: 403, error: "Teacher access required." };
  return null;
}
