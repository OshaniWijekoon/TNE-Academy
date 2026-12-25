import type { AcademyData, QuizSubmission, StorageMode } from "./types";

export type AcademyStateRecord = Omit<AcademyData, "quizSubmissions">;

interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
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
  return {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    ...extra,
  };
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
