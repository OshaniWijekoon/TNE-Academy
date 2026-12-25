"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/lib/types";

interface InteractiveQuizProps {
  gradeId: number;
  questions: QuizQuestion[];
  googleFormUrl: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export default function InteractiveQuiz({
  gradeId,
  questions,
  googleFormUrl,
}: InteractiveQuizProps) {
  const [started, setStarted] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ gradeId?: number }>;
      if (!custom.detail?.gradeId || custom.detail.gradeId === gradeId) {
        setStarted(true);
      }
    };
    window.addEventListener("tne:open-quiz", handler);
    if (window.location.hash === "#grade-quiz") {
      setStarted(true);
    }
    return () => window.removeEventListener("tne:open-quiz", handler);
  }, [gradeId]);

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (questions.length === 0) return;

    let earned = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) earned += 1;
    }
    setScore(earned);
    setSubmitted(true);
    setSaving(true);
    setSavedNotice(null);

    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gradeId,
          studentName: studentName.trim() || "Student",
          score: earned,
          total: questions.length,
        }),
      });
      if (res.ok) {
        setSavedNotice("Your score has been recorded for your teacher.");
      }
    } catch {
      // Score is still displayed immediately
    } finally {
      setSaving(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
    setSavedNotice(null);
  };

  const answeredCount = Object.keys(answers).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <section
      id="grade-quiz"
      className="mt-10 rounded-[18px] bg-[#FEF2F2] border-[1.5px] border-dashed border-[#FECACA] p-7 sm:p-10 scroll-mt-24"
    >
      {!started ? (
        <div className="min-h-[130px] flex flex-col items-center justify-center text-center">
          <h2 className="text-[22px] font-black text-[#111827]">
            Grade {gradeId} Interactive Quiz
          </h2>
          <p className="mt-2.5 text-[14px] text-[#4B5563] max-w-xl">
            Practice {questions.length} grade-matched English questions right here with instant
            auto-grading and helpful explanations for every answer.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={() => setStarted(true)}
              className="px-6 h-[38px] rounded-full bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-50 text-white text-[13px] font-bold transition-colors"
            >
              Start Grade {gradeId} Quiz · Instant Score Enabled
            </button>

            {googleFormUrl && (
              <a
                href={googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 h-[38px] rounded-full bg-white border border-[#FECACA] text-[#B91C1C] text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-white/80 transition-colors"
              >
                Open Google Form
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#FECACA]">
            <div>
              <span className="inline-flex items-center px-3 h-6 rounded-full bg-white text-[#B91C1C] text-[11px] font-extrabold tracking-wide">
                GRADE {String(gradeId).padStart(2, "0")} SELF-CHECK
              </span>
              <h2 className="mt-2 text-[22px] font-black text-[#111827]">
                Grade {gradeId} Interactive Quiz
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {googleFormUrl && (
                <a
                  href={googleFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 h-9 rounded-full bg-white border border-[#FECACA] text-[#B91C1C] text-[12px] font-bold inline-flex items-center gap-1.5"
                >
                  Google Form
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setStarted(false)}
                className="px-4 h-9 rounded-full bg-white border border-[#E5E7EB] text-[#4B5563] text-[12px] font-bold hover:text-[#111827]"
              >
                Collapse
              </button>
            </div>
          </div>

          {submitted && (
            <div className="mt-6 rounded-[16px] bg-white border border-[#FECACA] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-extrabold text-[#B91C1C] uppercase tracking-wide">
                  Instant Result
                </p>
                <p className="mt-1 text-[28px] font-black text-[#111827]">
                  {score} / {questions.length}{" "}
                  <span className="text-[18px] font-bold text-[#B91C1C]">({pct}%)</span>
                </p>
                <p className="mt-1 text-[13px] text-[#4B5563]">
                  {pct >= 80
                    ? "Excellent work! You have mastered this week's topic."
                    : pct >= 50
                      ? "Good effort! Review the highlighted explanations below."
                      : "Keep practicing! Read the explanations below and try again."}
                </p>
                {saving && (
                  <p className="mt-1 text-[12px] text-[#6B7280]">Saving your attempt...</p>
                )}
                {savedNotice && (
                  <p className="mt-1 text-[12px] font-semibold text-emerald-700">
                    {savedNotice}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleRetake}
                className="shrink-0 px-5 h-11 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Retake Quiz
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {!submitted && (
              <div className="rounded-[14px] bg-white border border-[#E5E7EB] p-5">
                <label
                  htmlFor="tne-student-name"
                  className="block text-[13px] font-extrabold text-[#111827] mb-2"
                >
                  Your Name (optional — shown to your teacher)
                </label>
                <input
                  id="tne-student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g., Amaya Perera"
                  maxLength={80}
                  className="w-full max-w-sm h-11 px-4 rounded-xl border border-[#E5E7EB] text-[14px] text-[#111827] focus:border-[#B91C1C] outline-none"
                />
              </div>
            )}

            {questions.map((q, idx) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-[14px] bg-white border border-[#E5E7EB] p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[15px] font-extrabold text-[#111827] leading-snug">
                      <span className="text-[#B91C1C] mr-1.5">{idx + 1}.</span>
                      {q.question}
                    </p>
                    {submitted && (
                      <span className="shrink-0">
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-label="Correct" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#B91C1C]" aria-label="Incorrect" />
                        )}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selected === optIdx;
                      const isAnswer = optIdx === q.correctIndex;

                      let btnStyle =
                        "bg-[#F9FAFB] border-[#E5E7EB] text-[#111827] hover:border-[#FECACA]";

                      if (submitted) {
                        if (isAnswer) {
                          btnStyle =
                            "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
                        } else if (isChosen && !isAnswer) {
                          btnStyle = "bg-[#FEF2F2] border-[#B91C1C] text-[#991B1B]";
                        } else {
                          btnStyle = "bg-white border-[#E5E7EB] text-[#6B7280]";
                        }
                      } else if (isChosen) {
                        btnStyle =
                          "bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C] font-bold";
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelect(q.id, optIdx)}
                          className={`text-left px-4 py-3 rounded-xl border-[1.5px] text-[14px] flex items-center gap-2.5 transition-colors ${btnStyle}`}
                        >
                          <span className="w-6 h-6 rounded-full bg-white border border-current/20 text-[12px] font-black flex items-center justify-center shrink-0">
                            {OPTION_LETTERS[optIdx]}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {submitted && q.explanation && (
                    <p className="mt-3.5 text-[13px] text-[#4B5563] bg-[#F9FAFB] rounded-lg px-3.5 py-2.5 border border-[#E5E7EB]">
                      <strong className="text-[#111827]">Explanation:</strong>{" "}
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            {!submitted && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-[13px] font-semibold text-[#4B5563]">
                  Answered {answeredCount} of {questions.length} questions
                </p>
                <button
                  type="submit"
                  className="px-8 h-12 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[14px] font-bold transition-colors"
                >
                  Submit Quiz &amp; See Score →
                </button>
              </div>
            )}
          </form>
        </div>
      )}
    </section>
  );
}
