import type { AcademyData, QuizSubmission, StorageMode, UserAccount, UserRole } from "./types";

export type AcademyStateRecord = Omit<AcademyData, "quizSubmissions" | "users">;

interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
}

export function getEnvDiagnostics(): { hasUrl: boolean; hasKey: boolean } {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();
  return { hasUrl: Boolean(url), hasKey: Boolean(key) };
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || "tne-uploads").trim();

  if (!url || !serviceRoleKey) {
    return null;
  }

  return { url, serviceRoleKey, bucket };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function getStorageMode(): StorageMode {
  return isSupabaseConfigured() ? "supabase" : "local";
}

function authHeaders(serviceRoleKey: string, extra?: Record<string, string>) {
  const headers: Record<string, string> = {
    apikey: serviceRoleKey,
    ...extra,
  };
  // Supabase's new sb_secret_... keys are non-JWT keys authenticated via `apikey`.
  // Legacy service_role JWT keys require `Authorization: Bearer <key>`.
  if (!serviceRoleKey.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${serviceRoleKey}`;
  }
  return headers;
}

export interface SupabaseHealthResult {
  ok: boolean;
  tables: {
    academy_state: boolean;
    quiz_submissions: boolean;
    users: boolean;
  };
  hint?: string;
}

export async function supabaseHealthCheck(): Promise<SupabaseHealthResult> {
  const cfg = requireConfig();
  const checkTable = async (name: string): Promise<{ ok: boolean; status: number; body: string }> => {
    try {
      const res = await fetch(`${cfg.url}/rest/v1/${name}?select=id&limit=1`, {
        method: "GET",
        headers: authHeaders(cfg.serviceRoleKey, { Accept: "application/json" }),
        cache: "no-store",
      });
      const body = res.ok ? "" : await res.text().catch(() => "");
      return { ok: res.ok, status: res.status, body };
    } catch (err) {
      return { ok: false, status: 0, body: err instanceof Error ? err.message : String(err) };
    }
  };

  const [academy, quizzes, users] = await Promise.all([
    checkTable("academy_state"),
    checkTable("quiz_submissions"),
    checkTable("users"),
  ]);

  const tables = {
    academy_state: academy.ok,
    quiz_submissions: quizzes.ok,
    users: users.ok,
  };

  const ok = tables.academy_state && tables.quiz_submissions && tables.users;
  let hint: string | undefined;
  if (!ok) {
    const statuses = [academy.status, quizzes.status, users.status];
    if (statuses.includes(401) || statuses.includes(403)) {
      hint =
        "Supabase rejected SUPABASE_SERVICE_ROLE_KEY. Copy the secret / service_role key from Project Settings -> API Keys and redeploy.";
    } else if (!tables.users && tables.academy_state && tables.quiz_submissions) {
      hint =
        "The 'users' table is missing. Run the public.users SQL block from supabase/schema.sql in Supabase SQL Editor.";
    } else if (!tables.academy_state || !tables.quiz_submissions || !tables.users) {
      hint =
        "One or more tables are missing. Run the full supabase/schema.sql script in Supabase SQL Editor.";
    }
  }

  return { ok, tables, hint };
}

function encodeStoragePath(storagePath: string): string {
  return storagePath
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function requireConfig(): SupabaseConfig {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error(
      "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) are not configured."
    );
  }
  return cfg;
}

export async function supabaseFetchState(): Promise<AcademyStateRecord | null> {
  const cfg = requireConfig();
  const res = await fetch(
    `${cfg.url}/rest/v1/academy_state?id=eq.main&select=data`,
    {
      method: "GET",
      headers: authHeaders(cfg.serviceRoleKey, { Accept: "application/json" }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase fetch academy_state failed (${res.status}): ${detail}`);
  }

  const rows = (await res.json()) as Array<{ data?: AcademyStateRecord }>;
  const data = rows?.[0]?.data;
  if (!data || !Array.isArray(data.grades) || data.grades.length !== 11) {
    return null;
  }
  return data;
}

export async function supabaseUpsertState(state: AcademyStateRecord): Promise<void> {
  const cfg = requireConfig();
  const res = await fetch(`${cfg.url}/rest/v1/academy_state?on_conflict=id`, {
    method: "POST",
    headers: authHeaders(cfg.serviceRoleKey, {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify({
      id: "main",
      data: state,
      updated_at: new Date().toISOString(),
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase upsert academy_state failed (${res.status}): ${detail}`);
  }
}

interface QuizSubmissionRow {
  id: string;
  grade_id: number;
  student_name: string;
  score: number;
  total: number;
  submitted_at: string;
}

export async function supabaseListQuizSubmissions(limit = 200): Promise<QuizSubmission[]> {
  const cfg = requireConfig();
  const res = await fetch(
    `${cfg.url}/rest/v1/quiz_submissions?select=id,grade_id,student_name,score,total,submitted_at&order=submitted_at.desc&limit=${limit}`,
    {
      method: "GET",
      headers: authHeaders(cfg.serviceRoleKey, { Accept: "application/json" }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase list quiz_submissions failed (${res.status}): ${detail}`);
  }

  const rows = (await res.json()) as QuizSubmissionRow[];
  return rows.map((row) => ({
    id: row.id,
    gradeId: row.grade_id,
    studentName: row.student_name,
    score: row.score,
    total: row.total,
    submittedAt: row.submitted_at,
  }));
}

export async function supabaseInsertQuizSubmission(sub: QuizSubmission): Promise<void> {
  const cfg = requireConfig();
  const res = await fetch(`${cfg.url}/rest/v1/quiz_submissions`, {
    method: "POST",
    headers: authHeaders(cfg.serviceRoleKey, {
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    }),
    body: JSON.stringify({
      id: sub.id,
      grade_id: sub.gradeId,
      student_name: sub.studentName,
      score: sub.score,
      total: sub.total,
      submitted_at: sub.submittedAt,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase insert quiz_submission failed (${res.status}): ${detail}`);
  }
}

export async function supabaseClearQuizSubmissions(): Promise<void> {
  const cfg = requireConfig();
  const res = await fetch(`${cfg.url}/rest/v1/quiz_submissions?id=neq.__none__`, {
    method: "DELETE",
    headers: authHeaders(cfg.serviceRoleKey, { Prefer: "return=minimal" }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase clear quiz_submissions failed (${res.status}): ${detail}`);
  }
}

interface UserRow {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  password_hash: string;
  grade_id: number | null;
  created_at: string;
}

function mapUserRow(row: UserRow): UserAccount {
  return {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    passwordHash: row.password_hash,
    gradeId: row.grade_id ?? undefined,
    createdAt: row.created_at,
  };
}

export async function supabaseListUsers(): Promise<UserAccount[]> {
  const cfg = requireConfig();
  const res = await fetch(
    `${cfg.url}/rest/v1/users?select=id,role,full_name,email,password_hash,grade_id,created_at&order=created_at.desc`,
    {
      method: "GET",
      headers: authHeaders(cfg.serviceRoleKey, { Accept: "application/json" }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase list users failed (${res.status}): ${detail}`);
  }

  const rows = (await res.json()) as UserRow[];
  return rows.map(mapUserRow);
}

export async function supabaseFindUserByEmail(email: string): Promise<UserAccount | null> {
  const cfg = requireConfig();
  const normalized = encodeURIComponent(email.trim().toLowerCase());
  const res = await fetch(
    `${cfg.url}/rest/v1/users?email=eq.${normalized}&select=id,role,full_name,email,password_hash,grade_id,created_at&limit=1`,
    {
      method: "GET",
      headers: authHeaders(cfg.serviceRoleKey, { Accept: "application/json" }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase find user by email failed (${res.status}): ${detail}`);
  }

  const rows = (await res.json()) as UserRow[];
  return rows[0] ? mapUserRow(rows[0]) : null;
}

export async function supabaseFindUserById(id: string): Promise<UserAccount | null> {
  const cfg = requireConfig();
  const encoded = encodeURIComponent(id);
  const res = await fetch(
    `${cfg.url}/rest/v1/users?id=eq.${encoded}&select=id,role,full_name,email,password_hash,grade_id,created_at&limit=1`,
    {
      method: "GET",
      headers: authHeaders(cfg.serviceRoleKey, { Accept: "application/json" }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase find user by id failed (${res.status}): ${detail}`);
  }

  const rows = (await res.json()) as UserRow[];
  return rows[0] ? mapUserRow(rows[0]) : null;
}

export async function supabaseInsertUser(user: UserAccount): Promise<void> {
  const cfg = requireConfig();
  const res = await fetch(`${cfg.url}/rest/v1/users`, {
    method: "POST",
    headers: authHeaders(cfg.serviceRoleKey, {
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    }),
    body: JSON.stringify({
      id: user.id,
      role: user.role,
      full_name: user.fullName,
      email: user.email.trim().toLowerCase(),
      password_hash: user.passwordHash,
      grade_id: user.gradeId ?? null,
      created_at: user.createdAt,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase insert user failed (${res.status}): ${detail}`);
  }
}

export async function supabaseUpdateUserPassword(
  userId: string,
  passwordHash: string
): Promise<void> {
  const cfg = requireConfig();
  const encoded = encodeURIComponent(userId);
  const res = await fetch(`${cfg.url}/rest/v1/users?id=eq.${encoded}`, {
    method: "PATCH",
    headers: authHeaders(cfg.serviceRoleKey, {
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    }),
    body: JSON.stringify({ password_hash: passwordHash }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase update user password failed (${res.status}): ${detail}`);
  }
}

export async function supabaseUploadObject(
  storagePath: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  const cfg = requireConfig();
  const encodedBucket = encodeURIComponent(cfg.bucket);
  const encodedPath = encodeStoragePath(storagePath);

  const res = await fetch(`${cfg.url}/storage/v1/object/${encodedBucket}/${encodedPath}`, {
    method: "POST",
    headers: authHeaders(cfg.serviceRoleKey, {
      "Content-Type": contentType || "application/octet-stream",
      "x-upsert": "true",
    }),
    body: new Uint8Array(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase Storage upload failed (${res.status}): ${detail}`);
  }

  return `${cfg.url}/storage/v1/object/public/${encodedBucket}/${encodedPath}`;
}

export async function supabaseDeleteObject(storagePath: string): Promise<void> {
  const cfg = requireConfig();
  const encodedBucket = encodeURIComponent(cfg.bucket);

  const res = await fetch(`${cfg.url}/storage/v1/object/${encodedBucket}`, {
    method: "DELETE",
    headers: authHeaders(cfg.serviceRoleKey, {
      "Content-Type": "application/json",
    }),
    body: JSON.stringify({ prefixes: [storagePath] }),
    cache: "no-store",
  });

  if (!res.ok && res.status !== 404) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase Storage delete failed (${res.status}): ${detail}`);
  }
}
