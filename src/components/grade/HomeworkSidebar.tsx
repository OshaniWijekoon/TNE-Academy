"use client";

import { useEffect, useState } from "react";
import { Check, ClipboardCheck, MessageCircle } from "lucide-react";
import type { HomeworkTask } from "@/lib/types";

interface HomeworkSidebarProps {
  gradeId: number;
  tasks: HomeworkTask[];
  whatsappUrl: string;
}

export default function HomeworkSidebar({
  gradeId,
  tasks,
  whatsappUrl,
}: HomeworkSidebarProps) {
  const storageKey = `tne_tasks_grade_${gradeId}`;
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          setCompleted(JSON.parse(saved) as Record<string, boolean>);
        }
      } catch {
        // Ignore storage read errors
      } finally {
        setHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [storageKey]);

  const toggleTask = (taskId: string) => {
    setCompleted((prev) => {
      const next = { ...prev, [taskId]: !prev[taskId] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const handleStartQuiz = () => {
    window.dispatchEvent(new CustomEvent("tne:open-quiz", { detail: { gradeId } }));
    const section = document.getElementById("grade-quiz");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isExternalWa = whatsappUrl.startsWith("https://");

  return (
    <aside className="tne-card border-t-[3px] border-t-[#C41E2A] flex flex-col">
      <div className="p-7 flex-1 flex flex-col bg-[#FBF8F6]">
        <div className="pb-4 border-b border-[#E6DFDB] flex items-center justify-between gap-2">
          <div>
            <p className="font-editorial italic text-[12px] text-[#C41E2A]">Checklist</p>
            <h2 className="font-display text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#1C1917]">
              This Week&apos;s Tasks
            </h2>
          </div>
          {hydrated && tasks.length > 0 && (
            <span className="px-2.5 py-1 rounded-none bg-white border border-[#EBC8CB] text-[10.5px] font-bold text-[#C41E2A] uppercase tracking-[0.08em]">
              {tasks.filter((t) => completed[t.id]).length}/{tasks.length} done
            </span>
          )}
        </div>

        <div className="mt-5 space-y-3 flex-1">
          {tasks.length === 0 ? (
            <div className="rounded-none bg-white border border-[#E6DFDB] p-5 font-editorial italic text-[13.5px] text-[#57534E]">
              No homework tasks posted for this week yet.
            </div>
          ) : (
            tasks.map((task) => {
              const checked = Boolean(completed[task.id]);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-pressed={checked}
                  className={`w-full text-left rounded-none bg-white p-4 border transition-colors flex items-start gap-3 cursor-pointer ${
                    checked
                      ? "border-[#C41E2A] bg-[#FDF4F4]"
                      : "border-[#E6DFDB] hover:border-[#C41E2A]"
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-none border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? "bg-[#C41E2A] border-[#C41E2A] text-white"
                        : "bg-white border-[#C8BEBA]"
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />}
                  </span>

                  <div className="min-w-0">
                    <p
                      className={`font-display text-[14px] font-bold leading-snug ${
                        checked ? "text-[#57534E] line-through" : "text-[#1C1917]"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-1 font-editorial text-[13px] text-[#57534E] leading-relaxed">
                      {task.description}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="mt-7 space-y-3">
          <button
            type="button"
            onClick={handleStartQuiz}
            className="tne-btn-primary tne-btn-sm w-full"
          >
            <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Start Grade {gradeId} Quiz →
          </button>

          <a
            href={whatsappUrl}
            target={isExternalWa ? "_blank" : undefined}
            rel={isExternalWa ? "noopener noreferrer" : undefined}
            className="tne-btn-secondary tne-btn-sm w-full"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Ask Teacher on WhatsApp
          </a>
        </div>
      </div>
    </aside>
  );
}
