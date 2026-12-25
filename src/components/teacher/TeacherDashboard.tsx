"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FolderUp,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  FOLDER_METAS,
  type FolderKey,
  type HomeworkTask,
  type NoticeItem,
  type PublicAcademyData,
  type QuizQuestion,
  type SectionId,
  type StorageMode,
  type TimetableSlot,
} from "@/lib/types";

interface TeacherDashboardProps {
  initialData: PublicAcademyData;
  initialAuthenticated: boolean;
  storageMode: StorageMode;
}

type TabKey = "notices" | "files" | "quizzes" | "timetable";

export default function TeacherDashboard({
  initialData,
  initialAuthenticated,
  storageMode,
}: TeacherDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [data, setData] = useState<PublicAcademyData>(initialData);
  const [activeTab, setActiveTab] = useState<TabKey>("notices");
  const [selectedGradeId, setSelectedGradeId] = useState<number>(1);
  const [resultsGradeFilter, setResultsGradeFilter] = useState<number>(0);

  const [toast, setToast] = useState<{ kind: "ok" | "err"; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Notices draft
  const [noticesDraft, setNoticesDraft] = useState<NoticeItem[]>(initialData.notices);

  // Upload & Link form state
  const [uploadFolder, setUploadFolder] = useState<FolderKey>("notes");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const [linkFolder, setLinkFolder] = useState<FolderKey>("notes");
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkFeatured, setLinkFeatured] = useState(false);

  const selectedGrade = data.grades.find((g) => g.id === selectedGradeId) ?? data.grades[0];
  const [driveUrlDraft, setDriveUrlDraft] = useState(selectedGrade.driveFolderUrl);
  const [tasksDraft, setTasksDraft] = useState<HomeworkTask[]>(selectedGrade.tasks);

  // Quiz draft
  const [googleFormDraft, setGoogleFormDraft] = useState(selectedGrade.googleFormUrl);
  const [questionsDraft, setQuestionsDraft] = useState<QuizQuestion[]>(
    selectedGrade.quizQuestions
  );

  // Timetable & Contact draft
  const [timetableDraft, setTimetableDraft] = useState<TimetableSlot[]>(data.timetable);
  const [contactDraft, setContactDraft] = useState(data.contact);
  const [newPin, setNewPin] = useState("");

  const showToast = (kind: "ok" | "err", message: string) => {
    setToast({ kind, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  };

  const selectGrade = (gradeId: number) => {
    setSelectedGradeId(gradeId);
    const grade = data.grades.find((g) => g.id === gradeId);
    if (!grade) return;
    setDriveUrlDraft(grade.driveFolderUrl);
    setTasksDraft(grade.tasks);
    setGoogleFormDraft(grade.googleFormUrl);
    setQuestionsDraft(grade.quizQuestions);
  };

  const refreshData = async () => {
    const res = await fetch("/api/academy", { cache: "no-store" });
    if (res.ok) {
      const next = (await res.json()) as PublicAcademyData;
      setData(next);
      setNoticesDraft(next.notices);
      setTimetableDraft(next.timetable);
      setContactDraft(next.contact);
      const grade = next.grades.find((g) => g.id === selectedGradeId);
      if (grade) {
        setDriveUrlDraft(grade.driveFolderUrl);
        setTasksDraft(grade.tasks);
        setGoogleFormDraft(grade.googleFormUrl);
        setQuestionsDraft(grade.quizQuestions);
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/teacher/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      const json = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok) {
        setAuthError(json.error || "Login failed");
        return;
      }
      setAuthenticated(true);
      setPinInput("");
      await refreshData();
    } catch {
      setAuthError("Could not reach server. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/teacher/auth", { method: "DELETE" });
    setAuthenticated(false);
    setPinInput("");
  };

  // --- Notices handlers ---
  const saveNotices = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/notices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notices: noticesDraft }),
      });
      const json = (await res.json()) as { error?: string; notices?: NoticeItem[] };
      if (!res.ok) {
        showToast("err", json.error || "Failed to save notices");
        return;
      }
      const saved = json.notices ?? noticesDraft;
      setNoticesDraft(saved);
      setData((prev) => ({ ...prev, notices: saved }));
      showToast("ok", "Notice board updated live on the Home page.");
    } finally {
      setBusy(false);
    }
  };

  // --- File upload & link handlers ---
  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      showToast("err", "Please select a file to upload.");
      return;
    }
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("gradeId", String(selectedGradeId));
      formData.append("folder", uploadFolder);
      formData.append("title", uploadTitle.trim() || uploadFile.name);
      formData.append("isFeatured", String(uploadFeatured));
      formData.append("file", uploadFile);

      const res = await fetch("/api/teacher/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { error?: string; files?: PublicAcademyData["grades"][0]["files"] };
      if (!res.ok) {
        showToast("err", json.error || "Upload failed");
        return;
      }
      setData((prev) => ({
        ...prev,
        grades: prev.grades.map((g) =>
          g.id === selectedGradeId ? { ...g, files: json.files ?? g.files } : g
        ),
      }));
      setUploadTitle("");
      setUploadFile(null);
      setUploadFeatured(false);
      const input = document.getElementById("teacher-file-input") as HTMLInputElement | null;
      if (input) input.value = "";
      showToast("ok", `Uploaded file to Grade ${selectedGradeId}!`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_link",
          gradeId: selectedGradeId,
          folder: linkFolder,
          title: linkTitle,
          url: linkUrl,
          isFeatured: linkFeatured,
        }),
      });
      const json = (await res.json()) as { error?: string; files?: PublicAcademyData["grades"][0]["files"] };
      if (!res.ok) {
        showToast("err", json.error || "Could not add link");
        return;
      }
      setData((prev) => ({
        ...prev,
        grades: prev.grades.map((g) =>
          g.id === selectedGradeId ? { ...g, files: json.files ?? g.files } : g
        ),
      }));
      setLinkTitle("");
      setLinkUrl("");
      setLinkFeatured(false);
      showToast("ok", `Added link to Grade ${selectedGradeId}.`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDriveUrl = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_drive",
          gradeId: selectedGradeId,
          driveFolderUrl: driveUrlDraft,
        }),
      });
      const json = (await res.json()) as { error?: string; driveFolderUrl?: string };
      if (!res.ok) {
        showToast("err", json.error || "Could not save Google Drive URL");
        return;
      }
      setData((prev) => ({
        ...prev,
        grades: prev.grades.map((g) =>
          g.id === selectedGradeId
            ? { ...g, driveFolderUrl: json.driveFolderUrl ?? driveUrlDraft }
            : g
        ),
      }));
      showToast("ok", `Google Drive link saved for Grade ${selectedGradeId}.`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/files", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gradeId: selectedGradeId, fileId }),
      });
      const json = (await res.json()) as { error?: string; files?: PublicAcademyData["grades"][0]["files"] };
      if (!res.ok) {
        showToast("err", json.error || "Delete failed");
        return;
      }
      setData((prev) => ({
        ...prev,
        grades: prev.grades.map((g) =>
          g.id === selectedGradeId ? { ...g, files: json.files ?? g.files } : g
        ),
      }));
      showToast("ok", "File removed.");
    } finally {
      setBusy(false);
    }
  };

  // --- Tasks handler ---
  const handleSaveTasks = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gradeId: selectedGradeId, tasks: tasksDraft }),
      });
      const json = (await res.json()) as { error?: string; tasks?: HomeworkTask[] };
      if (!res.ok) {
        showToast("err", json.error || "Could not save tasks");
        return;
      }
      const saved = json.tasks ?? tasksDraft;
      setTasksDraft(saved);
      setData((prev) => ({
        ...prev,
        grades: prev.grades.map((g) =>
          g.id === selectedGradeId ? { ...g, tasks: saved } : g
        ),
      }));
      showToast("ok", `Homework tasks saved for Grade ${selectedGradeId}.`);
    } finally {
      setBusy(false);
    }
  };

  // --- Quiz handler ---
  const handleSaveQuiz = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/quiz", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gradeId: selectedGradeId,
          googleFormUrl: googleFormDraft,
          quizQuestions: questionsDraft,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        googleFormUrl?: string;
        quizQuestions?: QuizQuestion[];
      };
      if (!res.ok) {
        showToast("err", json.error || "Could not save quiz");
        return;
      }
      const savedQuestions = json.quizQuestions ?? questionsDraft;
      setQuestionsDraft(savedQuestions);
      setData((prev) => ({
        ...prev,
        grades: prev.grades.map((g) =>
          g.id === selectedGradeId
            ? {
                ...g,
                googleFormUrl: json.googleFormUrl ?? googleFormDraft,
                quizQuestions: savedQuestions,
              }
            : g
        ),
      }));
      showToast("ok", `Quiz saved for Grade ${selectedGradeId}.`);
    } finally {
      setBusy(false);
    }
  };

  const handleClearSubmissions = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/quiz", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clearSubmissions: true }),
      });
      if (res.ok) {
        setData((prev) => ({ ...prev, quizSubmissions: [] }));
        showToast("ok", "Quiz results cleared.");
      }
    } finally {
      setBusy(false);
    }
  };

  // --- Timetable & Settings handlers ---
  const handleSaveTimetable = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/timetable", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timetable: timetableDraft }),
      });
      const json = (await res.json()) as { error?: string; timetable?: TimetableSlot[] };
      if (!res.ok) {
        showToast("err", json.error || "Could not save timetable");
        return;
      }
      const saved = json.timetable ?? timetableDraft;
      setTimetableDraft(saved);
      setData((prev) => ({ ...prev, timetable: saved }));
      showToast("ok", "Class timetable updated.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: contactDraft,
          newPin: newPin.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        contact?: PublicAcademyData["contact"];
        pinChanged?: boolean;
      };
      if (!res.ok) {
        showToast("err", json.error || "Could not save settings");
        return;
      }
      if (json.contact) {
        setContactDraft(json.contact);
        setData((prev) => ({ ...prev, contact: json.contact! }));
      }
      setNewPin("");
      showToast(
        "ok",
        json.pinChanged
          ? "Contact details and new Teacher PIN saved."
          : "Contact details updated."
      );
    } finally {
      setBusy(false);
    }
  };

  // ---- Login Screen ----
  if (!authenticated) {
    return (
      <div className="tne-container py-16">
        <div className="max-w-md mx-auto tne-card">
          <div className="h-2 bg-[#B91C1C]" />
          <div className="p-8">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mb-5">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-[26px] font-black text-[#111827]">Teacher Portal</h1>
            <p className="mt-2 text-[14px] text-[#4B5563]">
              Sign in with your Teacher PIN to manage notices, upload PDF worksheets, edit
              quizzes, and update the class timetable.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="tne-pin"
                  className="block text-[13px] font-bold text-[#111827] mb-1.5"
                >
                  Teacher PIN
                </label>
                <input
                  id="tne-pin"
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter PIN"
                  autoComplete="current-password"
                  className="w-full h-12 px-4 rounded-xl border border-[#E5E7EB] text-[15px] focus:border-[#B91C1C] outline-none"
                />
              </div>

              {authError && (
                <p className="text-[13px] font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-2.5">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-12 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-[14px] font-bold transition-colors"
              >
                {authLoading ? "Signing in..." : "Enter Teacher Portal →"}
              </button>
            </form>

            <p className="mt-5 text-[12px] text-[#6B7280] text-center">
              Default local setup PIN: <strong className="text-[#111827]">1234</strong> (change
              it anytime inside Timetable &amp; Contact settings).
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalFiles = data.grades.reduce((sum, g) => sum + g.files.length, 0);
  const totalQuestions = data.grades.reduce((sum, g) => sum + g.quizQuestions.length, 0);
  const filteredSubmissions =
    resultsGradeFilter === 0
      ? data.quizSubmissions
      : data.quizSubmissions.filter((s) => s.gradeId === resultsGradeFilter);

  const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "notices", label: "Notice Board", icon: <Bell className="w-4 h-4" /> },
    { key: "files", label: "Grade Files & Tasks", icon: <FolderUp className="w-4 h-4" /> },
    {
      key: "quizzes",
      label: "Quizzes & Results",
      icon: <ClipboardCheck className="w-4 h-4" />,
    },
    {
      key: "timetable",
      label: "Timetable & Contact",
      icon: <CalendarClock className="w-4 h-4" />,
    },
  ];

  return (
    <div className="tne-container pt-10 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 h-7 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[11px] font-extrabold tracking-wide">
              TEACHER ADMIN
            </span>
            {storageMode === "supabase" ? (
              <span className="inline-flex items-center px-3 h-7 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold tracking-wide">
                Cloud Sync · Supabase
              </span>
            ) : (
              <span className="inline-flex items-center px-3 h-7 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#4B5563] text-[11px] font-extrabold tracking-wide">
                Local Storage
              </span>
            )}
          </div>
          <h1 className="mt-2 text-[32px] font-black text-[#111827] tracking-tight">
            Teacher Dashboard
          </h1>
          <p className="text-[14px] text-[#4B5563]">
            Every change saves instantly to the academy hub for Grades 1–11 students.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="px-4 h-10 rounded-full border border-[#E5E7EB] text-[13px] font-bold text-[#111827] hover:bg-[#F9FAFB] inline-flex items-center gap-1.5"
          >
            View Student Hub
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 h-10 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-[#FEE2E2]"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`mt-5 rounded-xl px-4 py-3 text-[13px] font-bold border flex items-center gap-2 ${
            toast.kind === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
          }`}
        >
          {toast.kind === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          {toast.message}
        </div>
      )}

      {/* Summary Metrics */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Notices", value: data.notices.length },
          { label: "Files & Links (G1–11)", value: totalFiles },
          { label: "Quiz Questions", value: totalQuestions },
          { label: "Quiz Attempts", value: data.quizSubmissions.length },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[16px] bg-[#F9FAFB] border border-[#E5E7EB] p-5"
          >
            <p className="text-[12px] font-bold text-[#6B7280]">{stat.label}</p>
            <p className="mt-1 text-[28px] font-black text-[#111827]">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tab Bar */}
      <div className="mt-8 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 h-11 rounded-full text-[13px] font-bold inline-flex items-center gap-2 transition-colors border ${
                active
                  ? "bg-[#B91C1C] border-[#B91C1C] text-white"
                  : "bg-white border-[#E5E7EB] text-[#111827] hover:border-[#FECACA] hover:text-[#B91C1C]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Notice Board */}
      {activeTab === "notices" && (
        <section className="mt-6 tne-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-[20px] font-black text-[#111827]">Home Notice Board</h2>
              <p className="text-[13px] text-[#4B5563]">
                Shown inside the red-header TNE Notice Board card on the Home page.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setNoticesDraft((prev) => [
                  ...prev,
                  {
                    id: `notice-${Date.now()}`,
                    title: "",
                    description: "",
                    createdAt: new Date().toISOString(),
                  },
                ])
              }
              className="px-4 h-10 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-[#FEE2E2]"
            >
              <Plus className="w-4 h-4" />
              Add Notice
            </button>
          </div>

          <div className="space-y-4">
            {noticesDraft.map((notice, idx) => (
              <div
                key={notice.id}
                className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 flex flex-col sm:flex-row gap-3 items-start"
              >
                <div className="flex-1 w-full space-y-3">
                  <input
                    type="text"
                    value={notice.title}
                    onChange={(e) =>
                      setNoticesDraft((prev) =>
                        prev.map((n, i) => (i === idx ? { ...n, title: e.target.value } : n))
                      )
                    }
                    placeholder="Notice title (e.g., This Week's Notes Are Live)"
                    className="w-full h-10 px-3.5 rounded-lg bg-white border border-[#E5E7EB] text-[14px] font-bold text-[#111827]"
                  />
                  <input
                    type="text"
                    value={notice.description}
                    onChange={(e) =>
                      setNoticesDraft((prev) =>
                        prev.map((n, i) =>
                          i === idx ? { ...n, description: e.target.value } : n
                        )
                      )
                    }
                    placeholder="Short description"
                    className="w-full h-10 px-3.5 rounded-lg bg-white border border-[#E5E7EB] text-[13px] text-[#4B5563]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNoticesDraft((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Delete notice"
                  className="p-2.5 rounded-lg text-[#6B7280] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <button
              type="button"
              disabled={busy}
              onClick={saveNotices}
              className="px-7 h-11 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-[14px] font-bold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Notices
            </button>
          </div>
        </section>
      )}

      {/* Shared Grade Selector for Files and Quizzes */}
      {(activeTab === "files" || activeTab === "quizzes") && (
        <div className="mt-6 rounded-[16px] bg-[#F9FAFB] border border-[#E5E7EB] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-[12px] font-extrabold text-[#B91C1C] uppercase tracking-wide">
              Select Grade to Edit
            </p>
            <Link
              href={`/grade/${selectedGradeId}`}
              className="text-[12px] font-bold text-[#B91C1C] hover:underline inline-flex items-center gap-1"
            >
              Preview Grade {selectedGradeId} Page
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.grades.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => selectGrade(g.id)}
                className={`px-4 h-9 rounded-full text-[13px] font-bold border transition-colors ${
                  selectedGradeId === g.id
                    ? "bg-[#B91C1C] border-[#B91C1C] text-white"
                    : "bg-white border-[#E5E7EB] text-[#111827] hover:border-[#FECACA]"
                }`}
              >
                Grade {g.id}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Grade Files & Tasks */}
      {activeTab === "files" && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Upload + Add Link + Drive + File List */}
          <div className="lg:col-span-7 space-y-6">
            {/* Upload File */}
            <form onSubmit={handleUploadFile} className="tne-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#B91C1C]" />
                <h2 className="text-[18px] font-black text-[#111827]">
                  Upload File to Grade {selectedGradeId}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                    Folder
                  </label>
                  <select
                    value={uploadFolder}
                    onChange={(e) => setUploadFolder(e.target.value as FolderKey)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-[13px] font-semibold"
                  >
                    {FOLDER_METAS.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.number} {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                    Display Title (optional)
                  </label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder={`Grade_${selectedGradeId}_Week_02_Notes.pdf`}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                  />
                </div>
              </div>

              <input
                id="teacher-file-input"
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp,.txt"
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                className="block w-full text-[13px] text-[#4B5563] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-bold file:bg-[#FEF2F2] file:text-[#B91C1C] hover:file:bg-[#FEE2E2]"
              />
              <p className="text-[11px] text-[#6B7280]">
                Max 4 MB on Vercel; use External Link below for larger Google Drive files.
              </p>

              <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#111827] cursor-pointer">
                <input
                  type="checkbox"
                  checked={uploadFeatured}
                  onChange={(e) => setUploadFeatured(e.target.checked)}
                  className="accent-[#B91C1C]"
                />
                Set as featured weekly worksheet on Grade {selectedGradeId}
              </label>

              <div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 h-10 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-[13px] font-bold"
                >
                  Upload File
                </button>
              </div>
            </form>

            {/* Add External Link & Drive Folder */}
            <div className="tne-card p-6 space-y-5">
              <form onSubmit={handleAddLink} className="space-y-3 pb-5 border-b border-[#E5E7EB]">
                <h3 className="text-[16px] font-black text-[#111827]">
                  Add Google Drive / External Resource Link
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={linkFolder}
                    onChange={(e) => setLinkFolder(e.target.value as FolderKey)}
                    className="h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-[13px] font-semibold"
                  >
                    {FOLDER_METAS.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.number} {f.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={linkTitle}
                    onChange={(e) => setLinkTitle(e.target.value)}
                    placeholder="Resource title"
                    className="h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                  />
                </div>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#4B5563] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={linkFeatured}
                      onChange={(e) => setLinkFeatured(e.target.checked)}
                      className="accent-[#B91C1C]"
                    />
                    Featured worksheet
                  </label>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 h-9 rounded-full bg-[#111827] hover:bg-[#1F2937] text-white text-[12px] font-bold"
                  >
                    Add Link
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                <label className="block text-[13px] font-bold text-[#111827]">
                  Grade {selectedGradeId} Google Drive Folder URL (optional)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={driveUrlDraft}
                    onChange={(e) => setDriveUrlDraft(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/..."
                    className="flex-1 h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSaveDriveUrl}
                    className="px-5 h-10 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-bold"
                  >
                    Save URL
                  </button>
                </div>
              </div>
            </div>

            {/* Existing Files */}
            <div className="tne-card p-6">
              <h3 className="text-[16px] font-black text-[#111827] mb-4">
                Files in Grade {selectedGradeId} ({selectedGrade.files.length})
              </h3>
              <div className="space-y-2.5">
                {selectedGrade.files.length === 0 ? (
                  <p className="text-[13px] text-[#6B7280]">No files yet.</p>
                ) : (
                  selectedGrade.files.map((file) => (
                    <div
                      key={file.id}
                      className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#111827] truncate">
                          {file.title}{" "}
                          {file.isFeatured && (
                            <span className="ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[10px] font-extrabold">
                              FEATURED
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          Folder: {file.folder} · {file.kind}
                          {file.sizeLabel ? ` · ${file.sizeLabel}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteFile(file.id)}
                        aria-label={`Delete ${file.title}`}
                        className="p-2 rounded-lg text-[#6B7280] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Homework Tasks Editor */}
          <div className="lg:col-span-5">
            <div className="tne-card">
              <div className="h-2 bg-[#B91C1C]" />
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[18px] font-black text-[#111827]">
                    Grade {selectedGradeId} Homework Tasks
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setTasksDraft((prev) => [
                        ...prev,
                        {
                          id: `g${selectedGradeId}-task-${Date.now()}`,
                          title: "",
                          description: "",
                        },
                      ])
                    }
                    className="px-3 h-8 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                <div className="space-y-3">
                  {tasksDraft.map((task, idx) => (
                    <div
                      key={task.id}
                      className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={task.title}
                          onChange={(e) =>
                            setTasksDraft((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, title: e.target.value } : t
                              )
                            )
                          }
                          placeholder="Task title"
                          className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[13px] font-bold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setTasksDraft((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove task"
                          className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={task.description}
                        onChange={(e) =>
                          setTasksDraft((prev) =>
                            prev.map((t, i) =>
                              i === idx ? { ...t, description: e.target.value } : t
                            )
                          )
                        }
                        placeholder="Task instructions"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] text-[12px] text-[#4B5563]"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSaveTasks}
                  className="w-full h-11 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Grade {selectedGradeId} Tasks
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Quizzes & Results */}
      {activeTab === "quizzes" && (
        <div className="mt-6 space-y-6">
          <div className="tne-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-black text-[#111827]">
                  Grade {selectedGradeId} Quiz Builder
                </h2>
                <p className="text-[13px] text-[#4B5563]">
                  Edit built-in auto-graded questions or link an external Google Form.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setQuestionsDraft((prev) => [
                    ...prev,
                    {
                      id: `g${selectedGradeId}-q-${Date.now()}`,
                      question: "",
                      options: ["", "", "", ""],
                      correctIndex: 0,
                      explanation: "",
                    },
                  ])
                }
                className="px-4 h-10 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[13px] font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add Question
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                Optional Google Form Quiz URL
              </label>
              <input
                type="url"
                value={googleFormDraft}
                onChange={(e) => setGoogleFormDraft(e.target.value)}
                placeholder="https://docs.google.com/forms/..."
                className="w-full max-w-xl h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
              />
            </div>

            <div className="space-y-4">
              {questionsDraft.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 space-y-3"
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-2 text-[13px] font-black text-[#B91C1C] shrink-0">
                      Q{qIdx + 1}
                    </span>
                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) =>
                        setQuestionsDraft((prev) =>
                          prev.map((item, i) =>
                            i === qIdx ? { ...item, question: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Enter question text"
                      className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[13px] font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setQuestionsDraft((prev) => prev.filter((_, i) => i !== qIdx))
                      }
                      aria-label="Delete question"
                      className="p-2 rounded-lg text-[#6B7280] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.correctIndex === oIdx}
                          onChange={() =>
                            setQuestionsDraft((prev) =>
                              prev.map((item, i) =>
                                i === qIdx ? { ...item, correctIndex: oIdx } : item
                              )
                            )
                          }
                          aria-label={`Mark option ${oIdx + 1} as correct`}
                          className="accent-[#B91C1C]"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            setQuestionsDraft((prev) =>
                              prev.map((item, i) => {
                                if (i !== qIdx) return item;
                                const nextOpts = [...item.options] as [
                                  string,
                                  string,
                                  string,
                                  string,
                                ];
                                nextOpts[oIdx] = e.target.value;
                                return { ...item, options: nextOpts };
                              })
                            )
                          }
                          placeholder={`Option ${["A", "B", "C", "D"][oIdx]}`}
                          className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[13px]"
                        />
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) =>
                      setQuestionsDraft((prev) =>
                        prev.map((item, i) =>
                          i === qIdx ? { ...item, explanation: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Short explanation shown after submitting"
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[12px] text-[#4B5563]"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleSaveQuiz}
              className="px-7 h-11 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[14px] font-bold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Grade {selectedGradeId} Quiz
            </button>
          </div>

          {/* Student Quiz Results */}
          <div className="tne-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-[18px] font-black text-[#111827]">
                Recent Student Quiz Scores
              </h3>
              <div className="flex items-center gap-2">
                <select
                  value={resultsGradeFilter}
                  onChange={(e) => setResultsGradeFilter(Number(e.target.value))}
                  className="h-9 px-3 rounded-full border border-[#E5E7EB] text-[12px] font-bold bg-white"
                >
                  <option value={0}>All Grades</option>
                  {data.grades.map((g) => (
                    <option key={g.id} value={g.id}>
                      Grade {g.id}
                    </option>
                  ))}
                </select>
                {data.quizSubmissions.length > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleClearSubmissions}
                    className="px-3.5 h-9 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-bold"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {filteredSubmissions.length === 0 ? (
              <p className="text-[13px] text-[#6B7280] py-4">
                No quiz attempts recorded yet. When students submit a quiz, their scores appear
                here automatically.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] text-[11px] font-extrabold text-[#B91C1C] uppercase">
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 pr-4">Grade</th>
                      <th className="py-2.5 pr-4">Score</th>
                      <th className="py-2.5">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubmissions.map((sub) => (
                      <tr key={sub.id} className="border-b border-[#F3F4F6]">
                        <td className="py-3 pr-4 font-bold text-[#111827]">
                          {sub.studentName}
                        </td>
                        <td className="py-3 pr-4 text-[#4B5563]">Grade {sub.gradeId}</td>
                        <td className="py-3 pr-4 font-extrabold text-[#B91C1C]">
                          {sub.score} / {sub.total} (
                          {Math.round((sub.score / sub.total) * 100)}%)
                        </td>
                        <td className="py-3 text-[#6B7280]">
                          {new Date(sub.submittedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Timetable & Contact */}
      {activeTab === "timetable" && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Timetable Editor */}
          <div className="lg:col-span-7 tne-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-black text-[#111827]">
                Weekly Class Timetable
              </h2>
              <button
                type="button"
                onClick={() =>
                  setTimetableDraft((prev) => [
                    ...prev,
                    {
                      id: `tt-${Date.now()}`,
                      day: "Friday",
                      classGroup: "Revision Class",
                      time: "4:00 PM – 5:30 PM",
                      section: "primary",
                      highlighted: false,
                    },
                  ])
                }
                className="px-3.5 h-8 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Row
              </button>
            </div>

            <div className="space-y-3">
              {timetableDraft.map((slot, idx) => (
                <div
                  key={slot.id}
                  className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-3.5 space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={slot.day}
                      onChange={(e) =>
                        setTimetableDraft((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, day: e.target.value } : s))
                        )
                      }
                      placeholder="Day"
                      className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[13px] font-bold"
                    />
                    <input
                      type="text"
                      value={slot.classGroup}
                      onChange={(e) =>
                        setTimetableDraft((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, classGroup: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Class group"
                      className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[13px]"
                    />
                    <input
                      type="text"
                      value={slot.time}
                      onChange={(e) =>
                        setTimetableDraft((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, time: e.target.value } : s))
                        )
                      }
                      placeholder="Time"
                      className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[13px]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <select
                        value={slot.section}
                        onChange={(e) =>
                          setTimetableDraft((prev) =>
                            prev.map((s, i) =>
                              i === idx
                                ? { ...s, section: e.target.value as SectionId }
                                : s
                            )
                          )
                        }
                        className="h-8 px-2.5 rounded-lg bg-white border border-[#E5E7EB] text-[12px]"
                      >
                        <option value="primary">Primary</option>
                        <option value="junior">Junior</option>
                        <option value="olevel">O-Level</option>
                      </select>
                      <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#B91C1C]">
                        <input
                          type="checkbox"
                          checked={slot.highlighted}
                          onChange={(e) =>
                            setTimetableDraft((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, highlighted: e.target.checked } : s
                              )
                            )
                          }
                          className="accent-[#B91C1C]"
                        />
                        Highlight row
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setTimetableDraft((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove timetable row"
                      className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleSaveTimetable}
              className="px-6 h-11 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[13px] font-bold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Timetable
            </button>
          </div>

          {/* Contact & PIN Settings */}
          <form onSubmit={handleSaveSettings} className="lg:col-span-5 tne-card h-fit">
            <div className="h-2 bg-[#B91C1C]" />
            <div className="p-6 space-y-4">
              <h2 className="text-[18px] font-black text-[#111827]">
                Contact Details &amp; PIN
              </h2>

              <div>
                <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                  WhatsApp Display Number
                </label>
                <input
                  type="text"
                  value={contactDraft.whatsappDisplay}
                  onChange={(e) =>
                    setContactDraft((prev) => ({ ...prev, whatsappDisplay: e.target.value }))
                  }
                  placeholder="+94 77 123 4567"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                  WhatsApp Digits (for wa.me chat link)
                </label>
                <input
                  type="text"
                  value={contactDraft.whatsappDigits}
                  onChange={(e) =>
                    setContactDraft((prev) => ({ ...prev, whatsappDigits: e.target.value }))
                  }
                  placeholder="94771234567"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={contactDraft.email}
                  onChange={(e) =>
                    setContactDraft((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                  Class Mode
                </label>
                <input
                  type="text"
                  value={contactDraft.mode}
                  onChange={(e) =>
                    setContactDraft((prev) => ({ ...prev, mode: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                />
              </div>

              <div className="pt-3 border-t border-[#E5E7EB]">
                <label className="block text-[12px] font-bold text-[#4B5563] mb-1">
                  Change Teacher PIN (leave blank to keep current)
                </label>
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="New 4–20 character PIN"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-[13px]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Settings
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
