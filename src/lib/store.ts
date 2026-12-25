import fs from "node:fs/promises";
import path from "node:path";
import { createDefaultTeacherAccount, createSeedData } from "./seed-data";
import {
  isSupabaseConfigured,
  supabaseClearQuizSubmissions,
  supabaseDeleteObject,
  supabaseFetchState,
  supabaseFindUserByEmail,
  supabaseFindUserById,
  supabaseInsertQuizSubmission,
  supabaseInsertUser,
  supabaseListQuizSubmissions,
  supabaseListUsers,
  supabaseUpdateUserPassword,
  supabaseUploadObject,
  supabaseUpsertState,
  type AcademyStateRecord,
} from "./supabase";
import type {
  AcademyData,
  ClassFileItem,
  ContactSettings,
  PublicAcademyData,
  PublicUserSummary,
  QuizSubmission,
  UserAccount,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "academy-data.json");

function extractState(data: AcademyData): AcademyStateRecord {
  const { quizSubmissions: _subs, users: _users, ...state } = data;
  void _subs;
  void _users;
  return state;
}

function ensureTeacherInUsers(users: UserAccount[] | undefined): {
  users: UserAccount[];
  changed: boolean;
} {
  const list = Array.isArray(users) ? users : [];
  if (list.some((u) => u.role === "teacher")) {
    return { users: list, changed: false };
  }
  return { users: [createDefaultTeacherAccount(), ...list], changed: true };
}

async function readLocalAcademyData(): Promise<AcademyData> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as AcademyData;
    if (!parsed || !Array.isArray(parsed.grades) || parsed.grades.length !== 11) {
      throw new Error("Invalid academy-data.json structure");
    }
    const ensured = ensureTeacherInUsers(parsed.users);
    const hydrated: AcademyData = { ...parsed, users: ensured.users };
    if (ensured.changed) {
      await writeLocalAcademyData(hydrated).catch(() => undefined);
    }
    return hydrated;
  } catch {
    const seed = createSeedData();
    try {
      await writeLocalAcademyData(seed);
    } catch {
      return seed;
    }
    return seed;
  }
}

async function writeLocalAcademyData(data: AcademyData): Promise<void> {
  if (process.env.VERCEL) {
    throw new Error(
      "Supabase environment variables are not configured on Vercel yet. Please add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Project Settings."
    );
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${DATA_FILE}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tempPath, DATA_FILE);
}

export async function readAcademyData(): Promise<AcademyData> {
  if (isSupabaseConfigured()) {
    const [state, quizSubmissions, rawUsers] = await Promise.all([
      supabaseFetchState(),
      supabaseListQuizSubmissions(200),
      supabaseListUsers().catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        // Allow public Home page to stay online if users table hasn't been created yet
        if (msg.includes("404") || msg.includes("PGRST205") || msg.includes("42P01")) {
          return [] as UserAccount[];
        }
        throw err;
      }),
    ]);

    let users = rawUsers;
    if (!users.some((u) => u.role === "teacher")) {
      const defaultTeacher = createDefaultTeacherAccount();
      await supabaseInsertUser(defaultTeacher).catch(() => undefined);
      users = await supabaseListUsers().catch(() => [defaultTeacher]);
      if (!users.some((u) => u.role === "teacher")) {
        users = [defaultTeacher, ...users];
      }
    }

    if (!state) {
      const seed = createSeedData();
      await supabaseUpsertState(extractState(seed));
      return {
        ...extractState(seed),
        quizSubmissions,
        users,
      };
    }

    return {
      ...state,
      quizSubmissions,
      users,
    };
  }

  return readLocalAcademyData();
}

export function formatBackendError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (raw.includes("Supabase environment variables are not configured")) {
    return raw;
  }
  if (
    (lower.includes("pgrst205") || lower.includes("42p01") || lower.includes("could not find the table")) &&
    lower.includes("users")
  ) {
    return "The 'users' table is missing in Supabase. Open Supabase → SQL Editor and run the public.users SQL from supabase/schema.sql.";
  }
  if (
    lower.includes("pgrst205") ||
    lower.includes("42p01") ||
    lower.includes("could not find the table")
  ) {
    return "Database tables are missing in Supabase. Open Supabase → SQL Editor and run supabase/schema.sql.";
  }
  if (
    raw.includes("(401)") ||
    raw.includes("(403)") ||
    lower.includes("invalid api key") ||
    lower.includes("jwt")
  ) {
    return "Supabase rejected the API key. Double-check SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables (and redeploy after saving).";
  }
  if (lower.includes("fetch failed")) {
    return "Could not connect to Supabase. Verify NEXT_PUBLIC_SUPABASE_URL in Vercel Environment Variables and redeploy.";
  }
  return raw || "Something went wrong on the server. Please try again.";
}

export function stripPrivateFields(data: AcademyData): PublicAcademyData {
  const { teacherPin: _pin, users, ...rest } = data;
  void _pin;
  const students: PublicUserSummary[] = (users || [])
    .filter((u) => u.role === "student")
    .map((u) => ({
      id: u.id,
      role: u.role,
      fullName: u.fullName,
      email: u.email,
      gradeId: u.gradeId,
      createdAt: u.createdAt,
    }));
  return {
    ...rest,
    students,
  };
}

export async function readPublicAcademyData(): Promise<PublicAcademyData> {
  const data = await readAcademyData();
  return stripPrivateFields(data);
}

export async function writeAcademyData(data: AcademyData): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpsertState(extractState(data));
    return;
  }
  await writeLocalAcademyData(data);
}

export async function updateAcademyData(
  updater: (current: AcademyData) => AcademyData | Promise<AcademyData>
): Promise<AcademyData> {
  const current = await readAcademyData();
  const next = await updater(current);
  await writeAcademyData(next);
  return next;
}

export async function findUserByEmail(email: string): Promise<UserAccount | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  if (isSupabaseConfigured()) {
    let user = await supabaseFindUserByEmail(normalized);
    if (!user) {
      // Ensure default teacher exists if Supabase users table is brand new
      const users = await supabaseListUsers();
      if (!users.some((u) => u.role === "teacher")) {
        const defaultTeacher = createDefaultTeacherAccount();
        await supabaseInsertUser(defaultTeacher).catch(() => undefined);
        if (defaultTeacher.email === normalized) {
          user = defaultTeacher;
        }
      }
    }
    return user;
  }

  const data = await readLocalAcademyData();
  return data.users.find((u) => u.email.trim().toLowerCase() === normalized) ?? null;
}

export async function findUserById(userId: string): Promise<UserAccount | null> {
  if (isSupabaseConfigured()) {
    return supabaseFindUserById(userId);
  }
  const data = await readLocalAcademyData();
  return data.users.find((u) => u.id === userId) ?? null;
}

export async function createUserAccount(user: UserAccount): Promise<void> {
  const normalized: UserAccount = {
    ...user,
    email: user.email.trim().toLowerCase(),
  };

  if (isSupabaseConfigured()) {
    await supabaseInsertUser(normalized);
    return;
  }

  await updateAcademyData((current) => ({
    ...current,
    users: [normalized, ...current.users],
  }));
}

export async function updateUserPassword(
  userId: string,
  passwordHash: string
): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpdateUserPassword(userId, passwordHash);
    return;
  }

  await updateAcademyData((current) => ({
    ...current,
    users: current.users.map((u) =>
      u.id === userId ? { ...u, passwordHash } : u
    ),
  }));
}

export async function listUsersSafe(): Promise<PublicUserSummary[]> {
  const users = isSupabaseConfigured()
    ? await supabaseListUsers()
    : (await readLocalAcademyData()).users;
  return users.map((u) => ({
    id: u.id,
    role: u.role,
    fullName: u.fullName,
    email: u.email,
    gradeId: u.gradeId,
    createdAt: u.createdAt,
  }));
}

export async function appendQuizSubmission(submission: QuizSubmission): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseInsertQuizSubmission(submission);
    return;
  }
  await updateAcademyData((current) => ({
    ...current,
    quizSubmissions: [submission, ...current.quizSubmissions].slice(0, 200),
  }));
}

export async function clearQuizSubmissions(): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseClearQuizSubmissions();
    return;
  }
  await updateAcademyData((current) => ({
    ...current,
    quizSubmissions: [],
  }));
}

export async function uploadClassFile(
  gradeId: number,
  storedFileName: string,
  buffer: Buffer,
  contentType: string
): Promise<{ url: string; storagePath: string }> {
  const padded = String(gradeId).padStart(2, "0");
  const storagePath = `grade-${padded}/${storedFileName}`;

  if (isSupabaseConfigured()) {
    const url = await supabaseUploadObject(storagePath, buffer, contentType);
    return { url, storagePath };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Supabase environment variables are not configured on Vercel yet. Please add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Project Settings."
    );
  }

  const relativeDir = path.join("public", "uploads", `grade-${padded}`);
  const absDir = path.join(process.cwd(), relativeDir);
  await fs.mkdir(absDir, { recursive: true });
  await fs.writeFile(path.join(absDir, storedFileName), buffer);

  return {
    url: `/uploads/grade-${padded}/${storedFileName}`,
    storagePath,
  };
}

export async function deleteStoredClassFile(file: ClassFileItem): Promise<void> {
  if (file.kind !== "uploaded") return;

  if (isSupabaseConfigured()) {
    if (file.storagePath) {
      await supabaseDeleteObject(file.storagePath).catch(() => undefined);
    }
    return;
  }

  if (file.url.startsWith("/uploads/")) {
    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    const targetPath = path.resolve(process.cwd(), "public", file.url.slice(1));
    if (targetPath.startsWith(`${uploadsRoot}${path.sep}`)) {
      await fs.unlink(targetPath).catch(() => undefined);
    }
  }
}

export function buildWhatsAppUrl(contact: ContactSettings, message?: string): string {
  const digits = (contact.whatsappDigits || "").replace(/\D/g, "");
  if (digits.length >= 7) {
    const base = `https://wa.me/${digits}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
  }
  return "/timetable#contact";
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeNextPath(rawPath: string | undefined | null): string | null {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return null;
  }
  return trimmed;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
