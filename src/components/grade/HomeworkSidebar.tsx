"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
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
    <aside className="rounded-[18px] bg-[#F9FAFB] border border-[#E5E7EB] overflow-hidden flex flex-col">
      <div className="h-2 bg-[#B91C1C]" />
      <div className="p-7 flex-1 flex flex-col">
        <div className="pb-4 border-b border-[#E5E7EB] flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-extrabold text-[#B91C1C] tracking-wide">
            THIS WEEK&apos;S TASKS
          </h2>
          {hydrated && tasks.length > 0 && (
            <span className="text-[11px] font-bold text-[#6B7280]">
              {tasks.filter((t) => completed[t.id]).length}/{tasks.length} done
            </span>
          )}
        </div>

        <div className="mt-5 space-y-3.5 flex-1">
          {tasks.length === 0 ? (
            <div className="rounded-[12px] bg-white p-5 text-[13px] text-[#6B7280]">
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
                  className={`w-full text-left rounded-[12px] bg-white p-[18px] border transition-colors flex items-start gap-3 ${
                    checked
                      ? "border-[#FECACA] bg-[#FEF2F2]/40"
                      : "border-transparent hover:border-[#E5E7EB]"
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? "bg-[#B91C1C] border-[#B91C1C] text-white"
                        : "bg-white border-[#D1D5DB]"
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
            className="w-full h-12 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] transition-colors text-white text-[14px] font-bold flex items-center justify-center"
          >
            Start Grade {gradeId} Quiz →
          </button>

          <a
            href={whatsappUrl}
            target={isExternalWa ? "_blank" : undefined}
            rel={isExternalWa ? "noopener noreferrer" : undefined}
            className="w-full h-[46px] rounded-full bg-white border-[1.5px] border-[#E5E7EB] hover:border-[#FECACA] hover:text-[#B91C1C] transition-colors text-[#111827] text-[14px] font-bold flex items-center justify-center"
          >
            Ask Teacher on WhatsApp
          </a>
        </div>
      </div>
    </aside>
  );
}
