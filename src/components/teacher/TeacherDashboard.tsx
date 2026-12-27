"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FolderUp,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  Users,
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
  storageMode: StorageMode;
  teacherName: string;
}

type TabKey = "notices" | "files" | "quizzes" | "timetable";

export default function TeacherDashboard({
  initialData,
  storageMode,
  teacherName,
}: TeacherDashboardProps) {
  const router = useRouter();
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
  const [newPassword, setNewPassword] = useState("");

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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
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
          newPassword: newPassword || undefined,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        contact?: PublicAcademyData["contact"];
        pinChanged?: boolean;
        passwordChanged?: boolean;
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
      setNewPassword("");
      const updates: string[] = ["Contact details"];
      if (json.pinChanged) updates.push("Teacher Access Code");
      if (json.passwordChanged) updates.push("login password");
      showToast("ok", `${updates.join(", ")} saved!`);
    } finally {
      setBusy(false);
    }
  };

  const totalFiles = data.grades.reduce((sum, g) => sum + g.files.length, 0);
  const totalQuestions = data.grades.reduce((sum, g) => sum + g.quizQuestions.length, 0);
  const studentsList = data.students ?? [];
  const filteredSubmissions =
    resultsGradeFilter === 0
      ? data.quizSubmissions
      : data.quizSubmissions.filter((s) => s.gradeId === resultsGradeFilter);

  const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "notices", label: "Notice Board", icon: <Bell className="w-4 h-4" /> },
    { key: "files", label: "Grade Files & Tasks", icon: <FolderUp className="w-4 h-4" /> },
    {
      key: "quizzes",
      label: "Quizzes & Students",
      icon: <ClipboardCheck className="w-4 h-4" />,
    },
    {
      key: "timetable",
      label: "Timetable & Settings",
      icon: <CalendarClock className="w-4 h-4" />,
    },
  ];

  return (
    <div>
      {/* Editorial Crimson Header Strip */}
      <section className="tne-crimson-canvas py-12 text-white">
        <div className="tne-container flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center px-3 h-7 rounded-none bg-white text-[#C41E2A] text-[10px] font-bold uppercase tracking-[0.14em]">
                Teacher Admin
              </span>
              {storageMode === "supabase" ? (
                <span className="inline-flex items-center gap-2 px-3 h-7 rounded-none bg-white/15 border border-white/45 text-white text-[10px] font-bold uppercase tracking-[0.12em]">
                  <span className="w-1.5 h-1.5 rounded-none bg-white" aria-hidden="true" />
                  Cloud Sync · Supabase
                </span>
              ) : (
                <span className="inline-flex items-center px-3 h-7 rounded-none bg-white/15 border border-white/45 text-white text-[10px] font-bold uppercase tracking-[0.12em]">
                  Local Storage
                </span>
              )}
            </div>
            <h1 className="mt-3.5 font-display text-[32px] sm:text-[38px] font-extrabold tracking-tight leading-tight">
              Teacher Dashboard
            </h1>
            <p className="mt-1.5 font-editorial text-[15px] text-white/90">
              Signed in as <strong className="font-semibold text-white">{teacherName}</strong>.
              Every change saves instantly for Grades 1–11 students.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/" className="tne-btn-outline-white tne-btn-sm">
              View Student Hub
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="tne-btn-white tne-btn-sm"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </section>

      <div className="tne-container pt-8 pb-16">
        {/* Toast */}
        {toast && (
          <div
            role="status"
            className={`tne-accordion-open mb-6 rounded-none px-5 py-3.5 text-[13px] font-bold border flex items-center gap-2.5 ${
              toast.kind === "ok"
                ? "bg-[#1C1917] border-[#1C1917] text-white"
                : "bg-[#C41E2A] border-[#C41E2A] text-white"
            }`}
          >
            {toast.kind === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {toast.message}
          </div>
        )}

        {/* Summary Metrics (0px Editorial Tiles) */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: "Active Notices", value: data.notices.length },
            { label: "Registered Students", value: studentsList.length },
            { label: "Files & Links", value: totalFiles },
            { label: "Quiz Questions", value: totalQuestions },
            { label: "Quiz Attempts", value: data.quizSubmissions.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-none bg-white border border-[#E6DFDB] border-t-[3px] border-t-[#C41E2A] p-5 hover:border-[#C41E2A] transition-colors"
            >
              <p className="font-editorial italic text-[12.5px] text-[#57534E]">
                {stat.label}
              </p>
              <p className="mt-1.5 font-display text-[28px] font-extrabold text-[#1C1917] leading-none">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Tab Bar (0px Square Buttons) */}
        <div className="mt-8 flex flex-wrap gap-2.5 pb-6 border-b border-[#E6DFDB]">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={
                  active ? "tne-btn-primary tne-btn-sm" : "tne-btn-secondary tne-btn-sm"
                }
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Notice Board */}
        {activeTab === "notices" && (
          <section
            key="tab-notices"
            className="tne-accordion-open mt-7 tne-card border-t-[3px] border-t-[#C41E2A] p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <p className="tne-eyebrow">Home Page</p>
                <h2 className="font-display text-[21px] font-extrabold text-[#1C1917]">
                  Home Notice Board
                </h2>
                <p className="font-editorial text-[14px] text-[#57534E]">
                  Shown inside the crimson TNE Notice Board card on the Home page.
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
                className="tne-btn-soft tne-btn-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Notice
              </button>
            </div>

            <div className="space-y-4">
              {noticesDraft.map((notice, idx) => (
                <div
                  key={notice.id}
                  className="rounded-none bg-[#FBF8F6] border border-[#E6DFDB] p-4 flex flex-col sm:flex-row gap-3 items-start"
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
                      className="w-full h-10 px-3.5 rounded-none bg-white border border-[#DCD4D0] text-[14px] font-bold text-[#1C1917] focus:border-[#C41E2A] outline-none"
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
                      className="w-full h-10 px-3.5 rounded-none bg-white border border-[#DCD4D0] font-editorial text-[13.5px] text-[#57534E] focus:border-[#C41E2A] outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setNoticesDraft((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Delete notice"
                    className="p-2.5 rounded-none border border-transparent text-[#57534E] hover:text-[#C41E2A] hover:border-[#EBC8CB] hover:bg-white transition-colors"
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
                className="tne-btn-primary"
              >
                <Save className="w-4 h-4" />
                Save Notices
              </button>
            </div>
          </section>
        )}

        {/* Shared Grade Selector for Files and Quizzes */}
        {(activeTab === "files" || activeTab === "quizzes") && (
          <div className="mt-7 rounded-none bg-[#FBF8F6] border border-[#E6DFDB] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <p className="text-[11px] font-bold text-[#C41E2A] uppercase tracking-[0.14em]">
                Select Grade to Edit
              </p>
              <Link
                href={`/grade/${selectedGradeId}`}
                className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#C41E2A] hover:underline inline-flex items-center gap-1"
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
                  className={`px-4 h-9 rounded-none text-[11px] font-bold uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                    selectedGradeId === g.id
                      ? "bg-[#C41E2A] border-[#C41E2A] text-white"
                      : "bg-white border-[#DCD4D0] text-[#1C1917] hover:border-[#C41E2A] hover:text-[#C41E2A]"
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
          <div
            key="tab-files"
            className="tne-accordion-open mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left: Upload + Add Link + Drive + File List */}
            <div className="lg:col-span-7 space-y-6">
              {/* Upload File */}
              <form
                onSubmit={handleUploadFile}
                className="tne-card border-t-[3px] border-t-[#C41E2A] p-6 space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <Upload className="w-4 h-4 text-[#C41E2A]" />
                  <h2 className="font-display text-[18px] font-extrabold text-[#1C1917]">
                    Upload File to Grade {selectedGradeId}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                      Folder
                    </label>
                    <select
                      value={uploadFolder}
                      onChange={(e) => setUploadFolder(e.target.value as FolderKey)}
                      className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] bg-white text-[13px] font-semibold focus:border-[#C41E2A] outline-none"
                    >
                      {FOLDER_METAS.map((f) => (
                        <option key={f.key} value={f.key}>
                          {f.number} {f.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                      Display Title (optional)
                    </label>
                    <input
                      type="text"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder={`Grade_${selectedGradeId}_Week_02_Notes.pdf`}
                      className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                    />
                  </div>
                </div>

                <input
                  id="teacher-file-input"
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp,.txt"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-[13px] text-[#57534E] file:mr-4 file:py-2 file:px-4 file:rounded-none file:border file:border-[#EBC8CB] file:text-[11px] file:font-bold file:uppercase file:tracking-[0.1em] file:bg-[#FDF4F4] file:text-[#C41E2A] hover:file:bg-[#C41E2A] hover:file:text-white file:transition-colors file:cursor-pointer"
                />
                <p className="font-editorial italic text-[12px] text-[#57534E]">
                  Max 4 MB on Vercel; use External Link below for larger Google Drive files.
                </p>

                <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1C1917] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadFeatured}
                    onChange={(e) => setUploadFeatured(e.target.checked)}
                    className="accent-[#C41E2A] rounded-none"
                  />
                  Set as featured weekly worksheet on Grade {selectedGradeId}
                </label>

                <div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="tne-btn-primary tne-btn-sm"
                  >
                    Upload File
                  </button>
                </div>
              </form>

              {/* Add External Link & Drive Folder */}
              <div className="tne-card p-6 space-y-5">
                <form
                  onSubmit={handleAddLink}
                  className="space-y-3.5 pb-5 border-b border-[#E6DFDB]"
                >
                  <h3 className="font-display text-[16px] font-extrabold text-[#1C1917]">
                    Add Google Drive / External Resource Link
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={linkFolder}
                      onChange={(e) => setLinkFolder(e.target.value as FolderKey)}
                      className="h-10 px-3 rounded-none border border-[#DCD4D0] bg-white text-[13px] font-semibold focus:border-[#C41E2A] outline-none"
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
                      className="h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                    />
                  </div>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#57534E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={linkFeatured}
                        onChange={(e) => setLinkFeatured(e.target.checked)}
                        className="accent-[#C41E2A] rounded-none"
                      />
                      Featured worksheet
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="tne-btn-secondary tne-btn-sm"
                    >
                      Add Link
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#1C1917]">
                    Grade {selectedGradeId} Google Drive Folder URL (optional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="url"
                      value={driveUrlDraft}
                      onChange={(e) => setDriveUrlDraft(e.target.value)}
                      placeholder="https://drive.google.com/drive/folders/..."
                      className="flex-1 h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSaveDriveUrl}
                      className="tne-btn-soft tne-btn-sm"
                    >
                      Save URL
                    </button>
                  </div>
                </div>
              </div>

              {/* Existing Files */}
              <div className="tne-card p-6">
                <h3 className="font-display text-[16px] font-extrabold text-[#1C1917] mb-4">
                  Files in Grade {selectedGradeId} ({selectedGrade.files.length})
                </h3>
                <div className="space-y-2.5">
                  {selectedGrade.files.length === 0 ? (
                    <p className="font-editorial italic text-[13.5px] text-[#57534E]">
                      No files yet.
                    </p>
                  ) : (
                    selectedGrade.files.map((file) => (
                      <div
                        key={file.id}
                        className="rounded-none bg-[#FBF8F6] border border-[#E6DFDB] px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#1C1917] truncate">
                            {file.title}{" "}
                            {file.isFeatured && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-none bg-[#FDF4F4] border border-[#EBC8CB] text-[#C41E2A] text-[9.5px] font-bold uppercase tracking-[0.1em]">
                                Featured
                              </span>
                            )}
                          </p>
                          <p className="font-editorial italic text-[11.5px] text-[#57534E]">
                            Folder: {file.folder} · {file.kind}
                            {file.sizeLabel ? ` · ${file.sizeLabel}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteFile(file.id)}
                          aria-label={`Delete ${file.title}`}
                          className="p-2 rounded-none border border-transparent text-[#57534E] hover:text-[#C41E2A] hover:border-[#EBC8CB] hover:bg-white transition-colors"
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
              <div className="tne-card border-t-[3px] border-t-[#C41E2A]">
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-[17px] font-extrabold text-[#1C1917]">
                      Grade {selectedGradeId} Tasks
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
                      className="tne-btn-soft tne-btn-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>

                  <div className="space-y-3">
                    {tasksDraft.map((task, idx) => (
                      <div
                        key={task.id}
                        className="rounded-none bg-[#FBF8F6] border border-[#E6DFDB] p-3.5 space-y-2.5"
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
                            className="flex-1 h-9 px-3 rounded-none bg-white border border-[#DCD4D0] text-[13px] font-bold focus:border-[#C41E2A] outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setTasksDraft((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove task"
                            className="p-1.5 rounded-none border border-transparent text-[#57534E] hover:text-[#C41E2A] hover:border-[#EBC8CB] hover:bg-white transition-colors"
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
                          className="w-full px-3 py-2 rounded-none bg-white border border-[#DCD4D0] font-editorial text-[12.5px] text-[#57534E] focus:border-[#C41E2A] outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSaveTasks}
                    className="tne-btn-primary w-full"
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
          <div key="tab-quizzes" className="tne-accordion-open mt-7 space-y-6">
            <div className="tne-card border-t-[3px] border-t-[#C41E2A] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="tne-eyebrow">Assessment</p>
                  <h2 className="font-display text-[21px] font-extrabold text-[#1C1917]">
                    Grade {selectedGradeId} Quiz Builder
                  </h2>
                  <p className="font-editorial text-[14px] text-[#57534E]">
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
                  className="tne-btn-soft tne-btn-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Question
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                  Optional Google Form Quiz URL
                </label>
                <input
                  type="url"
                  value={googleFormDraft}
                  onChange={(e) => setGoogleFormDraft(e.target.value)}
                  placeholder="https://docs.google.com/forms/..."
                  className="w-full max-w-xl h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                />
              </div>

              <div className="space-y-4">
                {questionsDraft.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="rounded-none bg-[#FBF8F6] border border-[#E6DFDB] p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="mt-2.5 text-[12px] font-extrabold text-[#C41E2A] shrink-0">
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
                        className="flex-1 h-10 px-3 rounded-none bg-white border border-[#DCD4D0] text-[13px] font-bold focus:border-[#C41E2A] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setQuestionsDraft((prev) => prev.filter((_, i) => i !== qIdx))
                        }
                        aria-label="Delete question"
                        className="p-2 rounded-none border border-transparent text-[#57534E] hover:text-[#C41E2A] hover:border-[#EBC8CB] hover:bg-white transition-colors"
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
                            className="accent-[#C41E2A]"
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
                            className="flex-1 h-9 px-3 rounded-none bg-white border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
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
                      className="w-full h-9 px-3 rounded-none bg-white border border-[#DCD4D0] font-editorial text-[12.5px] text-[#57534E] focus:border-[#C41E2A] outline-none"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleSaveQuiz}
                className="tne-btn-primary"
              >
                <Save className="w-4 h-4" />
                Save Grade {selectedGradeId} Quiz
              </button>
            </div>

            {/* Student Quiz Results */}
            <div className="tne-card p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h3 className="font-display text-[19px] font-extrabold text-[#1C1917]">
                  Recent Student Quiz Scores
                </h3>
                <div className="flex items-center gap-2.5">
                  <select
                    value={resultsGradeFilter}
                    onChange={(e) => setResultsGradeFilter(Number(e.target.value))}
                    className="h-9 px-3 rounded-none border border-[#DCD4D0] text-[12px] font-bold bg-white focus:border-[#C41E2A] outline-none"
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
                      className="tne-btn-soft tne-btn-sm"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {filteredSubmissions.length === 0 ? (
                <p className="font-editorial italic text-[13.5px] text-[#57534E] py-4">
                  No quiz attempts recorded yet. When students submit a quiz, their scores appear
                  here automatically.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E6DFDB] text-[10.5px] font-bold text-[#C41E2A] uppercase tracking-[0.12em]">
                        <th className="py-3 pr-4">Student</th>
                        <th className="py-3 pr-4">Grade</th>
                        <th className="py-3 pr-4">Score</th>
                        <th className="py-3">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAE6]">
                      {filteredSubmissions.map((sub) => (
                        <tr key={sub.id}>
                          <td className="py-3 pr-4 font-bold text-[#1C1917]">
                            {sub.studentName}
                          </td>
                          <td className="py-3 pr-4 font-editorial text-[#57534E]">
                            Grade {sub.gradeId}
                          </td>
                          <td className="py-3 pr-4 font-bold text-[#C41E2A]">
                            {sub.score} / {sub.total} (
                            {Math.round((sub.score / sub.total) * 100)}%)
                          </td>
                          <td className="py-3 font-editorial text-[#57534E]">
                            {new Date(sub.submittedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Registered Students List */}
            <div className="tne-card p-6 sm:p-8">
              <h3 className="font-display text-[19px] font-extrabold text-[#1C1917] mb-5 flex items-center gap-2.5">
                <Users className="w-5 h-5 text-[#C41E2A]" aria-hidden="true" />
                Registered Students ({studentsList.length})
              </h3>
              {studentsList.length === 0 ? (
                <p className="font-editorial italic text-[13.5px] text-[#57534E]">
                  No students registered yet. Students can sign up free at{" "}
                  <Link href="/signup" className="text-[#C41E2A] font-semibold underline">
                    /signup
                  </Link>
                  .
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E6DFDB] text-[10.5px] font-bold text-[#C41E2A] uppercase tracking-[0.12em]">
                        <th className="py-3 pr-4">Name</th>
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Grade</th>
                        <th className="py-3">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAE6]">
                      {studentsList.map((stu) => (
                        <tr key={stu.id}>
                          <td className="py-3 pr-4 font-bold text-[#1C1917]">
                            {stu.fullName}
                          </td>
                          <td className="py-3 pr-4 font-editorial text-[#57534E]">
                            {stu.email}
                          </td>
                          <td className="py-3 pr-4 font-bold text-[#C41E2A]">
                            Grade {stu.gradeId || "-"}
                          </td>
                          <td className="py-3 font-editorial text-[#57534E]">
                            {new Date(stu.createdAt).toLocaleDateString()}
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
          <div
            key="tab-timetable"
            className="tne-accordion-open mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Timetable Editor */}
            <div className="lg:col-span-7 tne-card border-t-[3px] border-t-[#C41E2A] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[19px] font-extrabold text-[#1C1917]">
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
                  className="tne-btn-soft tne-btn-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Row
                </button>
              </div>

              <div className="space-y-3">
                {timetableDraft.map((slot, idx) => (
                  <div
                    key={slot.id}
                    className="rounded-none bg-[#FBF8F6] border border-[#E6DFDB] p-3.5 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={slot.day}
                        onChange={(e) =>
                          setTimetableDraft((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, day: e.target.value } : s))
                          )
                        }
                        placeholder="Day"
                        className="h-9 px-3 rounded-none bg-white border border-[#DCD4D0] text-[13px] font-bold focus:border-[#C41E2A] outline-none"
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
                        className="h-9 px-3 rounded-none bg-white border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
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
                        className="h-9 px-3 rounded-none bg-white border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3.5">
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
                          className="h-8 px-2.5 rounded-none bg-white border border-[#DCD4D0] text-[12px] font-semibold focus:border-[#C41E2A] outline-none"
                        >
                          <option value="primary">Primary</option>
                          <option value="junior">Junior</option>
                          <option value="olevel">O-Level</option>
                        </select>
                        <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C41E2A] cursor-pointer">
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
                            className="accent-[#C41E2A] rounded-none"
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
                        className="p-1.5 rounded-none border border-transparent text-[#57534E] hover:text-[#C41E2A] hover:border-[#EBC8CB] hover:bg-white transition-colors"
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
                className="tne-btn-primary"
              >
                <Save className="w-4 h-4" />
                Save Timetable
              </button>
            </div>

            {/* Contact & PIN Settings */}
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-5 tne-card border-t-[3px] border-t-[#C41E2A] h-fit"
            >
              <div className="p-6 space-y-4">
                <h2 className="font-display text-[19px] font-extrabold text-[#1C1917]">
                  Contact Details &amp; PIN
                </h2>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                    WhatsApp Display Number
                  </label>
                  <input
                    type="text"
                    value={contactDraft.whatsappDisplay}
                    onChange={(e) =>
                      setContactDraft((prev) => ({
                        ...prev,
                        whatsappDisplay: e.target.value,
                      }))
                    }
                    placeholder="+94 77 123 4567"
                    className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                    WhatsApp Digits (for wa.me chat link)
                  </label>
                  <input
                    type="text"
                    value={contactDraft.whatsappDigits}
                    onChange={(e) =>
                      setContactDraft((prev) => ({
                        ...prev,
                        whatsappDigits: e.target.value,
                      }))
                    }
                    placeholder="94771234567"
                    className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={contactDraft.email}
                    onChange={(e) =>
                      setContactDraft((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                    Class Mode
                  </label>
                  <input
                    type="text"
                    value={contactDraft.mode}
                    onChange={(e) =>
                      setContactDraft((prev) => ({ ...prev, mode: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                  />
                </div>

                <div className="pt-4 border-t border-[#E6DFDB] space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                      Change Teacher Access Code (for new teacher sign-ups)
                    </label>
                    <input
                      type="password"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="New 4–20 character access code"
                      className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E] mb-1.5">
                      Update Your Login Password (leave blank to keep current)
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min. 6 characters)"
                      className="w-full h-10 px-3 rounded-none border border-[#DCD4D0] text-[13px] focus:border-[#C41E2A] outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="tne-btn-primary w-full"
                >
                  <Save className="w-4 h-4" />
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
