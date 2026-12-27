import type { AcademyData, QuizSubmission, StorageMode, UserAccount, UserRole } from "./types";

export type AcademyStateRecord = Omit<AcademyData, "quizSubmissions" | "users">;

interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
}

export type SupabaseKeyKind =
  | "missing"
  | "sb_secret"
  | "sb_publishable"
  | "supabase_access_token"
  | "jwt_service_role"
  | "jwt_anon"
  | "jwt_other"
  | "invalid_format";

function cleanEnvValue(raw: string | undefined): string {
  let val = (raw || "").trim();
  if (
    val.length >= 2 &&
    ((val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'")))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

function cleanUrl(raw: string | undefined): string {
  const val = cleanEnvValue(raw).replace(/\/+$/, "");
  if (!val) return "";
  if (!/^https?:\/\//i.test(val)) {
    return `https://${val}`;
  }
  return val;
}

function cleanKey(raw: string | undefined): string {
  return cleanEnvValue(raw).replace(/^bearer\s+/i, "").trim();
}

function inspectSupabaseKey(key: string): {
  keyKind: SupabaseKeyKind;
  keyLength: number;
  hasMaskedChars: boolean;
  jwtRef?: string;
} {
  if (!key) {
    return { keyKind: "missing", keyLength: 0, hasMaskedChars: false };
  }

  const hasMaskedChars = /[•*·]/.test(key) || /[^\x20-\x7E]/.test(key);
  const keyLength = key.length;

  if (key.startsWith("sb_secret_")) {
    return { keyKind: "sb_secret", keyLength, hasMaskedChars };
  }
  if (key.startsWith("sb_publishable_")) {
    return { keyKind: "sb_publishable", keyLength, hasMaskedChars };
  }
  if (key.startsWith("sbp_")) {
    return { keyKind: "supabase_access_token", keyLength, hasMaskedChars };
  }

  const parts = key.split(".");
  if (parts.length === 3 && key.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(
        Buffer.from(parts[1], "base64url").toString("utf8")
      ) as { role?: unknown; ref?: unknown };
      const jwtRef = typeof payload.ref === "string" ? payload.ref : undefined;
      if (payload.role === "service_role") {
        return { keyKind: "jwt_service_role", keyLength, hasMaskedChars, jwtRef };
      }
      if (payload.role === "anon") {
        return { keyKind: "jwt_anon", keyLength, hasMaskedChars, jwtRef };
      }
      return { keyKind: "jwt_other", keyLength, hasMaskedChars, jwtRef };
    } catch {
      return { keyKind: "invalid_format", keyLength, hasMaskedChars };
    }
  }

  return { keyKind: "invalid_format", keyLength, hasMaskedChars };
}

function sanitizeSupabaseError(rawBody: string, secretKey: string): string {
  const trimmed = (rawBody || "").trim();
  if (!trimmed) return "";

  let extracted = trimmed;
  try {
    const parsed = JSON.parse(trimmed) as {
      message?: unknown;
      error?: unknown;
      hint?: unknown;
      error_description?: unknown;
    };
    const parts = [
      typeof parsed.message === "string" ? parsed.message : "",
      typeof parsed.error === "string" ? parsed.error : "",
      typeof parsed.error_description === "string" ? parsed.error_description : "",
      typeof parsed.hint === "string" ? parsed.hint : "",
    ].filter(Boolean);
    if (parts.length > 0) {
      extracted = parts.join(" — ");
    }
  } catch {
    // Not JSON; keep trimmed raw text
  }

  const redacted = secretKey ? extracted.split(secretKey).join("[REDACTED]") : extracted;
  return redacted.slice(0, 200);
}

export function getEnvDiagnostics(): {
  hasUrl: boolean;
  hasKey: boolean;
  urlHost: string | null;
  keyKind: SupabaseKeyKind;
  keyLength: number;
  hasMaskedChars: boolean;
} {
  const url = cleanUrl(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = cleanKey(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );
  let urlHost: string | null = null;
  if (url) {
    try {
      urlHost = new URL(url).host;
    } catch {
      urlHost = null;
    }
  }
  const keyInfo = inspectSupabaseKey(key);
  return {
    hasUrl: Boolean(url),
    hasKey: Boolean(key),
    urlHost,
    keyKind: keyInfo.keyKind,
    keyLength: keyInfo.keyLength,
    hasMaskedChars: keyInfo.hasMaskedChars,
  };
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = cleanUrl(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceRoleKey = cleanKey(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );
  const bucket = cleanEnvValue(process.env.SUPABASE_STORAGE_BUCKET) || "tne-uploads";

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
    "User-Agent": "tne-academy-server/1.0",
    apikey: serviceRoleKey,
    ...extra,
  };
  // Supabase's new sb_secret_... / sb_publishable_... keys are non-JWT keys authenticated via `apikey`.
  // Legacy service_role JWT keys require `Authorization: Bearer <key>`.
  if (
    !serviceRoleKey.startsWith("sb_secret_") &&
    !serviceRoleKey.startsWith("sb_publishable_")
  ) {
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
  httpStatus?: number;
  supabaseError?: string;
  hint?: string;
}

export async function supabaseHealthCheck(): Promise<SupabaseHealthResult> {
  const cfg = requireConfig();
  const keyInfo = inspectSupabaseKey(cfg.serviceRoleKey);
  const emptyTables = {
    academy_state: false,
    quiz_submissions: false,
    users: false,
  };

  if (keyInfo.keyKind === "sb_publishable") {
    return {
      ok: false,
      tables: emptyTables,
      hint: "You pasted the Publishable key (sb_publishable_...) into SUPABASE_SERVICE_ROLE_KEY. Copy the Secret key (sb_secret_...) or Legacy service_role key instead, then Redeploy.",
    };
  }
  if (keyInfo.keyKind === "jwt_anon") {
    return {
      ok: false,
      tables: emptyTables,
      hint: "You pasted the public 'anon' key into SUPABASE_SERVICE_ROLE_KEY. Copy the Legacy 'service_role' key or Secret key (sb_secret_...) instead, then Redeploy.",
    };
  }
  if (keyInfo.keyKind === "supabase_access_token") {
    return {
      ok: false,
      tables: emptyTables,
      hint: "You pasted a Supabase Personal Access Token (sbp_...). Copy your project's Secret key (sb_secret_...) or Legacy service_role key from Project Settings -> API Keys.",
    };
  }

  let urlHost: string | null = null;
  try {
    urlHost = new URL(cfg.url).host;
  } catch {
    urlHost = null;
  }

  const checkTable = async (
    name: string
  ): Promise<{ ok: boolean; status: number; body: string }> => {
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
  let httpStatus: number | undefined;
  let supabaseError: string | undefined;

  if (!ok) {
    const checks = [academy, quizzes, users];
    const firstFailure = checks.find((c) => !c.ok);
    if (firstFailure) {
      httpStatus = firstFailure.status;
      const cleanedErr = sanitizeSupabaseError(firstFailure.body, cfg.serviceRoleKey);
      supabaseError = cleanedErr || undefined;
    }

    const statuses = checks.map((c) => c.status);
    if (keyInfo.hasMaskedChars) {
      hint =
        "The pasted SUPABASE_SERVICE_ROLE_KEY contains hidden/masked characters. Click the Reveal/eye icon in Supabase API Keys before copying, then Redeploy.";
    } else if (
      keyInfo.jwtRef &&
      urlHost &&
      urlHost.toLowerCase().endsWith(".supabase.co") &&
      !urlHost.toLowerCase().startsWith(`${keyInfo.jwtRef.toLowerCase()}.`)
    ) {
      hint = `The key belongs to Supabase project '${keyInfo.jwtRef}', which does not match NEXT_PUBLIC_SUPABASE_URL ('${urlHost}').`;
    } else if (statuses.includes(401) || statuses.includes(403)) {
      hint = `Supabase rejected SUPABASE_SERVICE_ROLE_KEY (${supabaseError || `HTTP ${httpStatus}`}). Copy the secret / service_role key from Project Settings -> API Keys and redeploy.`;
    } else if (!tables.users && tables.academy_state && tables.quiz_submissions) {
      hint =
        "The 'users' table is missing. Run the public.users SQL block from supabase/schema.sql in Supabase SQL Editor.";
    } else if (statuses.includes(0)) {
      hint = `Could not connect to Supabase (${supabaseError || "network error"}). Check NEXT_PUBLIC_SUPABASE_URL and redeploy.`;
    } else {
      hint =
        "One or more tables are missing. Run the full supabase/schema.sql script in Supabase SQL Editor.";
    }
  }

  return { ok, tables, httpStatus, supabaseError, hint };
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
