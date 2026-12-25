import { NextResponse } from "next/server";
import { getTeacherAuthError } from "@/lib/auth";
import { clearQuizSubmissions, isSafeHttpUrl, updateAcademyData } from "@/lib/store";
import type { QuizQuestion } from "@/lib/types";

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

  const payload = body as {
    clearSubmissions?: boolean;
    gradeId?: number;
    googleFormUrl?: string;
    quizQuestions?: unknown;
  };

  if (payload.clearSubmissions) {
    await clearQuizSubmissions();
    return NextResponse.json({ ok: true, quizSubmissions: [] });
  }

  const gradeId = Number(payload.gradeId);
  if (!Number.isInteger(gradeId) || gradeId < 1 || gradeId > 11) {
    return NextResponse.json({ error: "Valid gradeId is required" }, { status: 400 });
  }

  const googleFormUrl = String(payload.googleFormUrl ?? "").trim();
  if (googleFormUrl && !isSafeHttpUrl(googleFormUrl)) {
    return NextResponse.json(
      { error: "Please enter a valid http:// or https:// Google Form URL" },
      { status: 400 }
    );
  }

  if (!Array.isArray(payload.quizQuestions)) {
    return NextResponse.json({ error: "quizQuestions array is required" }, { status: 400 });
  }

  const quizQuestions: QuizQuestion[] = payload.quizQuestions
    .map((entry, idx) => {
      const q = entry as Partial<QuizQuestion>;
      const question = String(q.question ?? "").trim();
      if (!question || !Array.isArray(q.options) || q.options.length !== 4) return null;
      const options = q.options.map((opt) => String(opt ?? "").trim()) as [
        string,
        string,
        string,
        string,
      ];
      const correctIndex = Number(q.correctIndex);
      return {
        id: String(q.id || `g${gradeId}-q-${Date.now()}-${idx}`),
        question,
        options,
        correctIndex:
          Number.isInteger(correctIndex) && correctIndex >= 0 && correctIndex <= 3
            ? correctIndex
            : 0,
        explanation: String(q.explanation ?? "").trim(),
      };
    })
    .filter((item): item is QuizQuestion => item !== null);

  await updateAcademyData((current) => ({
    ...current,
    grades: current.grades.map((g) =>
      g.id === gradeId ? { ...g, googleFormUrl, quizQuestions } : g
    ),
  }));

  return NextResponse.json({ ok: true, googleFormUrl, quizQuestions });
}
