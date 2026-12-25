import fs from "node:fs/promises";
import path from "node:path";
import { createSeedData } from "./seed-data";
import {
  isSupabaseConfigured,
  supabaseClearQuizSubmissions,
  supabaseDeleteObject,
  supabaseFetchState,
  supabaseInsertQuizSubmission,
  supabaseListQuizSubmissions,
  supabaseUploadObject,
  supabaseUpsertState,
  type AcademyStateRecord,
} from "./supabase";
import type {
  AcademyData,
  ClassFileItem,
  ContactSettings,
  PublicAcademyData,
  QuizSubmission,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "academy-data.json");

function extractState(data: AcademyData): AcademyStateRecord {
  const { quizSubmissions: _subs, ...state } = data;
  void _subs;
  return state;
}

async function readLocalAcademyData(): Promise<AcademyData> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as AcademyData;
    if (!parsed || !Array.isArray(parsed.grades) || parsed.grades.length !== 11) {
      throw new Error("Invalid academy-data.json structure");
    }
    return parsed;
  } catch {
    const seed = createSeedData();
    try {
      await writeLocalAcademyData(seed);
    } catch {
      // Read-only filesystem (e.g., Vercel before Supabase env vars are set)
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
    const [state, quizSubmissions] = await Promise.all([
      supabaseFetchState(),
      supabaseListQuizSubmissions(200),
    ]);

    if (!state) {
      const seed = createSeedData();
      await supabaseUpsertState(extractState(seed));
      return {
        ...extractState(seed),
        quizSubmissions,
      };
    }

    return {
      ...state,
      quizSubmissions,
    };
  }

  return readLocalAcademyData();
}

export function stripPrivateFields(data: AcademyData): PublicAcademyData {
  const { teacherPin: _pin, ...publicData } = data;
  void _pin;
  return publicData;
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

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
