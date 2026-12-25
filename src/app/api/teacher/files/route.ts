import { NextResponse } from "next/server";
import { getTeacherAuthError } from "@/lib/auth";
import { deleteStoredClassFile, isSafeHttpUrl, updateAcademyData } from "@/lib/store";
import type { ClassFileItem, FolderKey } from "@/lib/types";

const ALLOWED_FOLDERS = new Set<FolderKey>(["notes", "grammar", "past_papers"]);

export async function POST(request: Request) {
  const authErr = await getTeacherAuthError();
  if (authErr) {
    return NextResponse.json({ error: authErr.error }, { status: authErr.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = body as {
    action?: "add_link" | "update_drive";
    gradeId?: number;
    title?: string;
    folder?: FolderKey;
    url?: string;
    isFeatured?: boolean;
    driveFolderUrl?: string;
  };

  const gradeId = Number(payload.gradeId);
  if (!Number.isInteger(gradeId) || gradeId < 1 || gradeId > 11) {
    return NextResponse.json({ error: "Invalid grade ID" }, { status: 400 });
  }

  if (payload.action === "update_drive") {
    const driveUrl = String(payload.driveFolderUrl ?? "").trim();
    if (driveUrl && !isSafeHttpUrl(driveUrl)) {
      return NextResponse.json(
        { error: "Please enter a valid http:// or https:// Google Drive URL" },
        { status: 400 }
      );
    }

    await updateAcademyData((current) => ({
      ...current,
      grades: current.grades.map((g) =>
        g.id === gradeId ? { ...g, driveFolderUrl: driveUrl } : g
      ),
    }));

    return NextResponse.json({ ok: true, driveFolderUrl: driveUrl });
  }

  const folder = (payload.folder ?? "notes") as FolderKey;
  const title = String(payload.title ?? "").trim().slice(0, 140);
  const url = String(payload.url ?? "").trim();
  const isFeatured = Boolean(payload.isFeatured);

  if (!ALLOWED_FOLDERS.has(folder)) {
    return NextResponse.json({ error: "Invalid folder" }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (!isSafeHttpUrl(url)) {
    return NextResponse.json(
      { error: "Please enter a valid http:// or https:// link" },
      { status: 400 }
    );
  }

  const newFile: ClassFileItem = {
    id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    folder,
    kind: "link",
    url,
    sizeLabel: "External Link",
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
      return { ...g, files: [newFile, ...existing] };
    }),
  }));

  const grade = updated.grades.find((g) => g.id === gradeId);
  return NextResponse.json({ ok: true, file: newFile, files: grade?.files ?? [] });
}

export async function DELETE(request: Request) {
  const authErr = await getTeacherAuthError();
  if (authErr) {
    return NextResponse.json({ error: authErr.error }, { status: authErr.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = body as { gradeId?: number; fileId?: string };
  const gradeId = Number(payload.gradeId);
  const fileId = String(payload.fileId ?? "").trim();

  if (!Number.isInteger(gradeId) || gradeId < 1 || gradeId > 11 || !fileId) {
    return NextResponse.json({ error: "gradeId and fileId are required" }, { status: 400 });
  }

  let removedFile: ClassFileItem | undefined;

  const updated = await updateAcademyData((current) => ({
    ...current,
    grades: current.grades.map((g) => {
      if (g.id !== gradeId) return g;
      removedFile = g.files.find((f) => f.id === fileId);
      return {
        ...g,
        files: g.files.filter((f) => f.id !== fileId),
      };
    }),
  }));

  if (removedFile) {
    await deleteStoredClassFile(removedFile);
  }

  const grade = updated.grades.find((g) => g.id === gradeId);
  return NextResponse.json({ ok: true, files: grade?.files ?? [] });
}
