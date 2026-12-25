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
    <aside className="tne-card flex flex-col">
      <div className="h-2.5 bg-gradient-to-r from-[#DC2626] to-[#B91C1C]" />
      <div className="p-7 flex-1 flex flex-col bg-[#FFF8F8]/50">
        <div className="pb-4 border-b-2 border-[#F1E5E5] flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-black text-[#B91C1C] tracking-wide">
            THIS WEEK&apos;S TASKS
          </h2>
          {hydrated && tasks.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#FECACA] text-[11px] font-extrabold text-[#B91C1C]">
              {tasks.filter((t) => completed[t.id]).length}/{tasks.length} done
            </span>
          )}
        </div>

        <div className="mt-5 space-y-3.5 flex-1">
          {tasks.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#EFE3E3] p-5 text-[13px] text-[#6B7280]">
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
                  className={`w-full text-left rounded-2xl bg-white p-[18px] border-2 transition-all flex items-start gap-3 ${
                    checked
                      ? "border-[#FCA5A5] bg-[#FEF2F2]/60"
                      : "border-[#EFE3E3] hover:border-[#FECACA]"
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
                      checked
                        ? "bg-[#B91C1C] border-[#B91C1C] text-white scale-110"
                        : "bg-white border-[#D1D5DB] scale-100"
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />}
                  </span>

                  <div className="min-w-0">
                    <p
                      className={`text-[15px] font-extrabold leading-snug ${
                        checked ? "text-[#6B7280] line-through" : "text-[#111827]"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-1 text-[13px] text-[#4B5563] leading-relaxed">
                      {task.description}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="mt-8 space-y-3.5">
          <button
            type="button"
            onClick={handleStartQuiz}
            className="tne-btn-primary w-full text-[14px]"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            Start Grade {gradeId} Quiz →
          </button>

          <a
            href={whatsappUrl}
            target={isExternalWa ? "_blank" : undefined}
            rel={isExternalWa ? "noopener noreferrer" : undefined}
            className="tne-btn-secondary w-full text-[14px]"
          >
            <MessageCircle className="w-4 h-4 text-[#B91C1C]" aria-hidden="true" />
            Ask Teacher on WhatsApp
          </a>
        </div>
      </div>
    </aside>
  );
}
