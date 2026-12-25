import path from "node:path";
import { NextResponse } from "next/server";
import { getTeacherAuthError } from "@/lib/auth";
import { formatBytes, updateAcademyData, uploadClassFile } from "@/lib/store";
import type { ClassFileItem, FolderKey } from "@/lib/types";

const MAX_BYTES = process.env.VERCEL ? 4 * 1024 * 1024 : 15 * 1024 * 1024;
const ALLOWED_EXTS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".png",
  ".jpg",
  ".jpeg",
  ".txt",
  ".webp",
]);
const ALLOWED_FOLDERS = new Set<FolderKey>(["notes", "grammar", "past_papers"]);

export async function POST(request: Request) {
  const authErr = await getTeacherAuthError();
  if (authErr) {
    return NextResponse.json({ error: authErr.error }, { status: authErr.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const gradeId = Number(formData.get("gradeId"));
  const folderRaw = String(formData.get("folder") ?? "notes") as FolderKey;
  const titleRaw = String(formData.get("title") ?? "").trim();
  const isFeatured = String(formData.get("isFeatured") ?? "") === "true";
  const file = formData.get("file");

  if (!Number.isInteger(gradeId) || gradeId < 1 || gradeId > 11) {
    return NextResponse.json({ error: "Invalid grade ID" }, { status: 400 });
  }
  if (!ALLOWED_FOLDERS.has(folderRaw)) {
    return NextResponse.json({ error: "Invalid folder" }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please select a file to upload" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    const limitMb = process.env.VERCEL ? 4 : 15;
    return NextResponse.json(
      {
        error: `File exceeds ${limitMb} MB limit. For larger files, upload to Google Drive and use Add Link.`,
      },
      { status: 400 }
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTS.has(ext)) {
    return NextResponse.json(
      { error: "Allowed types: PDF, DOC, DOCX, PPT, PPTX, PNG, JPG, WEBP, TXT" },
      { status: 400 }
    );
  }

  const safeBase =
    path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 60) || "file";
  const storedFileName = `${Date.now()}-${safeBase}${ext}`;

  let uploaded: { url: string; storagePath: string };
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    uploaded = await uploadClassFile(
      gradeId,
      storedFileName,
      buffer,
      file.type || "application/octet-stream"
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "File upload failed";
    return NextResponse.json({ error: message }, { status: 503 });
  }

  const newFile: ClassFileItem = {
    id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: titleRaw || file.name,
    folder: folderRaw,
    kind: "uploaded",
    url: uploaded.url,
    storagePath: uploaded.storagePath,
    fileName: file.name,
    sizeLabel: formatBytes(file.size),
    uploadedAt: new Date().toISOString(),
    isFeatured,
  };

  const updated = await updateAcademyData((current) => ({
    ...current,
    grades: current.grades.map((g) => {
      if (g.id !== gradeId) return g;
      const existing = isFeatured
        ? g.files.map((f) => ({ ...f, isFeatured: false }))
        : g.files;
      return {
        ...g,
        files: [newFile, ...existing],
      };
    }),
  }));

  const grade = updated.grades.find((g) => g.id === gradeId);
  return NextResponse.json({ ok: true, file: newFile, files: grade?.files ?? [] });
}
