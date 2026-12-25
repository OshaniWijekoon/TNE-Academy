import { NextResponse } from "next/server";
import { getTeacherAuthError } from "@/lib/auth";
import { updateAcademyData } from "@/lib/store";
import type { NoticeItem } from "@/lib/types";

export async function PUT(request: Request) {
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

  const rawNotices = (body as { notices?: unknown }).notices;
  if (!Array.isArray(rawNotices)) {
    return NextResponse.json({ error: "notices array is required" }, { status: 400 });
  }

  const sanitized: NoticeItem[] = rawNotices
    .map((entry, idx) => {
      const item = entry as Partial<NoticeItem>;
      const title = String(item.title ?? "").trim().slice(0, 120);
      const description = String(item.description ?? "").trim().slice(0, 260);
      if (!title) return null;
      return {
        id: String(item.id || `notice-${Date.now()}-${idx}`),
        title,
        description,
        createdAt: item.createdAt || new Date().toISOString(),
      };
    })
    .filter((item): item is NoticeItem => item !== null);

  await updateAcademyData((current) => ({
    ...current,
    notices: sanitized,
  }));

  return NextResponse.json({ ok: true, notices: sanitized });
}
