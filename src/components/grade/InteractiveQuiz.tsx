"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, ExternalLink, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/lib/types";

interface InteractiveQuizProps {
  gradeId: number;
  questions: QuizQuestion[];
  googleFormUrl: string;
  defaultStudentName?: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export default function InteractiveQuiz({
  gradeId,
  questions,
  googleFormUrl,
  defaultStudentName = "",
}: InteractiveQuizProps) {
  const [started, setStarted] = useState(false);
  const [studentName, setStudentName] = useState(defaultStudentName);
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
    const handleHashChange = () => {
      if (window.location.hash === "#grade-quiz") {
        setStarted(true);
      }
    };
    window.addEventListener("tne:open-quiz", handler);
    window.addEventListener("hashchange", handleHashChange);
    const rafId = window.requestAnimationFrame(() => {
      if (window.location.hash === "#grade-quiz") {
        setStarted(true);
      }
    });
    return () => {
      window.removeEventListener("tne:open-quiz", handler);
      window.removeEventListener("hashchange", handleHashChange);
      window.cancelAnimationFrame(rafId);
    };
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
          studentName: studentName.trim() || defaultStudentName || "Student",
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
      className="mt-10 rounded-none bg-[#FBF8F6] border border-[#E6DFDB] border-t-[3px] border-t-[#C41E2A] p-7 sm:p-10 scroll-mt-24"
    >
      {!started ? (
        <div className="min-h-[140px] flex flex-col items-center justify-center text-center">
          <p className="tne-eyebrow">Self-Check Practice</p>
          <h2 className="mt-1.5 font-display text-[26px] font-extrabold text-[#1C1917] tracking-tight">
            Grade {gradeId} Interactive Quiz
          </h2>
          <p className="mt-2.5 font-editorial text-[15px] text-[#57534E] max-w-xl leading-relaxed">
            Practice {questions.length} grade-matched English questions right here with instant
            auto-grading and helpful explanations for every answer.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={() => setStarted(true)}
              className="tne-btn-primary"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              Start Grade {gradeId} Quiz · Instant Score
            </button>

            {googleFormUrl && (
              <a
                href={googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tne-btn-secondary"
              >
                Open Google Form
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="tne-accordion-open">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DFDB]">
            <div>
              <p className="tne-eyebrow">Grade {String(gradeId).padStart(2, "0")} Self-Check</p>
              <h2 className="mt-1 font-display text-[24px] font-extrabold text-[#1C1917] tracking-tight">
                Grade {gradeId} Interactive Quiz
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {googleFormUrl && (
                <a
                  href={googleFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tne-btn-soft tne-btn-sm"
                >
                  Google Form
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setStarted(false)}
                className="tne-btn-secondary tne-btn-sm"
              >
                Collapse
              </button>
            </div>
          </div>

          {submitted && (
            <div className="tne-accordion-open mt-6 rounded-none bg-white border border-[#E6DFDB] border-l-[3px] border-l-[#C41E2A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold text-[#C41E2A] uppercase tracking-[0.14em]">
                  Instant Result
                </p>
                <p className="mt-1 font-display text-[30px] font-extrabold text-[#1C1917]">
                  {score} / {questions.length}{" "}
                  <span className="text-[18px] font-bold text-[#C41E2A]">({pct}%)</span>
                </p>
                <p className="mt-1 font-editorial text-[14px] text-[#57534E]">
                  {pct >= 80
                    ? "Excellent work! You have mastered this week's topic."
                    : pct >= 50
                      ? "Good effort! Review the highlighted explanations below."
                      : "Keep practicing! Read the explanations below and try again."}
                </p>
                {saving && (
                  <p className="mt-1 font-editorial italic text-[12px] text-[#57534E]">
                    Saving your attempt...
                  </p>
                )}
                {savedNotice && (
                  <p className="mt-1 text-[12px] font-bold text-[#1C1917]">{savedNotice}</p>
                )}
              </div>

              <button
                type="button"
                onClick={handleRetake}
                className="tne-btn-primary tne-btn-sm shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Retake Quiz
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {!submitted && (
              <div className="rounded-none bg-white border border-[#E6DFDB] p-5">
                <label
                  htmlFor="tne-student-name"
                  className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917] mb-2"
                >
                  Student Name (shown to your teacher)
                </label>
                <input
                  id="tne-student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g., Amaya Perera"
                  maxLength={80}
                  className="w-full max-w-sm h-11 px-4 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium text-[#1C1917] focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
                />
              </div>
            )}

            {questions.map((q, idx) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-none bg-white border border-[#E6DFDB] p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-[15px] font-bold text-[#1C1917] leading-snug">
                      <span className="text-[#C41E2A] mr-2">{idx + 1}.</span>
                      {q.question}
                    </p>
                    {submitted && (
                      <span className="shrink-0">
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-[#1C1917]" aria-label="Correct" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#C41E2A]" aria-label="Incorrect" />
                        )}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selected === optIdx;
                      const isAnswer = optIdx === q.correctIndex;

                      let btnStyle =
                        "bg-[#FBF8F6] border-[#E6DFDB] text-[#1C1917] hover:border-[#C41E2A]";
                      let letterStyle = "bg-white border-[#DCD4D0] text-[#1C1917]";

                      if (submitted) {
                        if (isAnswer) {
                          btnStyle =
                            "bg-[#1C1917] border-[#1C1917] text-white font-bold";
                          letterStyle = "bg-white border-white text-[#1C1917]";
                        } else if (isChosen && !isAnswer) {
                          btnStyle =
                            "bg-[#C41E2A] border-[#C41E2A] text-white font-bold";
                          letterStyle = "bg-white border-white text-[#C41E2A]";
                        } else {
                          btnStyle = "bg-white border-[#EFEAE6] text-[#78716C]";
                          letterStyle = "bg-[#FBF8F6] border-[#EFEAE6] text-[#78716C]";
                        }
                      } else if (isChosen) {
                        btnStyle =
                          "bg-[#FDF4F4] border-[#C41E2A] text-[#C41E2A] font-bold";
                        letterStyle = "bg-[#C41E2A] border-[#C41E2A] text-white";
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelect(q.id, optIdx)}
                          className={`rounded-none text-left px-4 py-3 border text-[13.5px] flex items-center gap-3 transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          <span
                            className={`w-6 h-6 rounded-none border text-[11px] font-bold flex items-center justify-center shrink-0 ${letterStyle}`}
                          >
                            {OPTION_LETTERS[optIdx]}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {submitted && q.explanation && (
                    <p className="mt-4 font-editorial text-[13.5px] text-[#57534E] bg-[#FBF8F6] rounded-none px-4 py-3 border border-[#E6DFDB] border-l-[3px] border-l-[#C41E2A]">
                      <strong className="font-display text-[11px] uppercase tracking-[0.08em] text-[#1C1917]">
                        Explanation:
                      </strong>{" "}
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            {!submitted && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="font-editorial italic text-[14px] text-[#57534E]">
                  Answered {answeredCount} of {questions.length} questions
                </p>
                <button type="submit" className="tne-btn-primary tne-btn-lg">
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
