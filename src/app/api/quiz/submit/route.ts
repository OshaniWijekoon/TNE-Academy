import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { appendQuizSubmission, formatBackendError } from "@/lib/store";
import type { QuizSubmission } from "@/lib/types";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to submit your quiz score." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = body as Partial<{
    gradeId: number;
    studentName: string;
    score: number;
    total: number;
  }>;

  const gradeId = Number(payload.gradeId);
  const score = Number(payload.score);
  const total = Number(payload.total);
  const studentName = String(payload.studentName ?? session.fullName).trim().slice(0, 80);

  if (
    !Number.isInteger(gradeId) ||
    gradeId < 1 ||
    gradeId > 11 ||
    !Number.isFinite(score) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    score < 0 ||
    score > total
  ) {
    return NextResponse.json({ error: "Invalid quiz submission data" }, { status: 400 });
  }

  const submission: QuizSubmission = {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gradeId,
    studentName: studentName || session.fullName || "Student",
    score: Math.round(score),
    total: Math.round(total),
    submittedAt: new Date().toISOString(),
  };

  try {
    await appendQuizSubmission(submission);
    return NextResponse.json({ ok: true, submission });
  } catch (err) {
    return NextResponse.json(
      { error: formatBackendError(err) },
      { status: 503 }
    );
  }
}
