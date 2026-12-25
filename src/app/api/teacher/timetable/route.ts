import { NextResponse } from "next/server";
import { getTeacherAuthError } from "@/lib/auth";
import { updateAcademyData } from "@/lib/store";
import type { SectionId, TimetableSlot } from "@/lib/types";

const ALLOWED_SECTIONS = new Set<SectionId>(["primary", "junior", "olevel"]);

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

  const rawSlots = (body as { timetable?: unknown }).timetable;
  if (!Array.isArray(rawSlots)) {
    return NextResponse.json({ error: "timetable array is required" }, { status: 400 });
  }

  const timetable: TimetableSlot[] = rawSlots
    .map((entry, idx) => {
      const slot = entry as Partial<TimetableSlot>;
      const day = String(slot.day ?? "").trim().slice(0, 40);
      const classGroup = String(slot.classGroup ?? "").trim().slice(0, 120);
      const time = String(slot.time ?? "").trim().slice(0, 80);
      const section = ALLOWED_SECTIONS.has(slot.section as SectionId)
        ? (slot.section as SectionId)
        : "primary";
      if (!day || !classGroup || !time) return null;
      return {
        id: String(slot.id || `tt-${Date.now()}-${idx}`),
        day,
        classGroup,
        time,
        section,
        highlighted: Boolean(slot.highlighted),
      };
    })
    .filter((item): item is TimetableSlot => item !== null);

  await updateAcademyData((current) => ({
    ...current,
    timetable,
  }));

  return NextResponse.json({ ok: true, timetable });
}
