import { NextResponse } from "next/server";
import { getTeacherAuthError } from "@/lib/auth";
import { updateAcademyData } from "@/lib/store";
import type { HomeworkTask } from "@/lib/types";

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

  const payload = body as { gradeId?: number; tasks?: unknown };
  const gradeId = Number(payload.gradeId);

  if (!Number.isInteger(gradeId) || gradeId < 1 || gradeId > 11 || !Array.isArray(payload.tasks)) {
    return NextResponse.json({ error: "Valid gradeId and tasks array required" }, { status: 400 });
  }

  const tasks: HomeworkTask[] = payload.tasks
    .map((entry, idx) => {
      const item = entry as Partial<HomeworkTask>;
      const title = String(item.title ?? "").trim().slice(0, 120);
      const description = String(item.description ?? "").trim().slice(0, 260);
      if (!title) return null;
      return {
        id: String(item.id || `g${gradeId}-task-${Date.now()}-${idx}`),
        title,
        description,
      };
    })
    .filter((item): item is HomeworkTask => item !== null);

  await updateAcademyData((current) => ({
    ...current,
    grades: current.grades.map((g) => (g.id === gradeId ? { ...g, tasks } : g)),
  }));

  return NextResponse.json({ ok: true, tasks });
}
