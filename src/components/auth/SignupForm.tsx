"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

interface SignupFormProps {
  initialRole?: UserRole;
}

export default function SignupForm({ initialRole = "student" }: SignupFormProps) {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [gradeId, setGradeId] = useState<number>(6);
  const [teacherCode, setTeacherCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-type your password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          email,
          password,
          gradeId: role === "student" ? gradeId : undefined,
          teacherCode: role === "teacher" ? teacherCode : undefined,
          rememberMe,
        }),
      });
      const rawText = await res.text();
      let json: {
        ok?: boolean;
        error?: string;
        user?: { role: UserRole; gradeId?: number };
      } = {};
      try {
        json = rawText ? JSON.parse(rawText) : {};
      } catch {
        // Non-JSON server response
      }
      if (!res.ok || !json.user) {
        setError(
          json.error ||
            `Server error (HTTP ${res.status}). Please check your database setup or try again.`
        );
        return;
      }

      const destination =
        json.user.role === "teacher"
          ? "/teacher"
          : `/grade/${json.user.gradeId || 1}`;
      router.push(destination);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tne-card grid grid-cols-1 lg:grid-cols-12 overflow-hidden border-t-[3px] border-t-[#C41E2A]">
      {/* Left Crimson Chalk-Doodle Showcase Panel */}
      <div className="lg:col-span-5 tne-crimson-canvas border-b lg:border-b-0 lg:border-r border-[#E6DFDB] text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-2 px-3 h-7 rounded-none bg-white text-[#C41E2A] text-[10px] font-bold uppercase tracking-[0.14em]">
            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            Join TNE Academy
          </span>
          <h2 className="mt-5 font-display text-[26px] font-extrabold leading-tight tracking-tight">
            Your Grades 1–11 English Hub Awaits
          </h2>
          <p className="mt-2.5 font-editorial text-[14.5px] text-white/90 leading-relaxed">
            Create your free account in 30 seconds to open lessons, download printable PDFs,
            and check your English progress.
          </p>
        </div>

        {/* Full uncropped classroom banner in crisp 0px white gallery mat */}
        <div className="rounded-none bg-white p-2.5 border border-[#E6DFDB] shadow-[0_18px_36px_-18px_rgba(28,25,23,0.45)]">
          <img
            src="/images/tne-home-hero.jpg"
            alt="TNE Academy English Academy For Grades 1–11 Join Us"
            className="w-full h-auto object-contain bg-white"
          />
        </div>

        <ul className="space-y-3 text-[13px] font-semibold">
          <li className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-none bg-white/15 border border-white/40 flex items-center justify-center shrink-0">
              <FileText className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            </span>
            Instant PDF Notes &amp; Past Papers
          </li>
          <li className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-none bg-white/15 border border-white/40 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            </span>
            Weekly Homework Checklist Tracker
          </li>
          <li className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-none bg-white/15 border border-white/40 flex items-center justify-center shrink-0">
              <Award className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            </span>
            Auto-Graded English Quizzes
          </li>
        </ul>
      </div>

      {/* Right Sign-Up Form Panel */}
      <div className="lg:col-span-7 p-7 sm:p-10 bg-white">
        <div className="flex items-center justify-between gap-2">
          <p className="tne-eyebrow">Create Account</p>
          <Link
            href="/"
            className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#57534E] hover:text-[#C41E2A] transition-colors"
          >
            ← Back Home
          </Link>
        </div>

        <h1 className="mt-2.5 font-display text-[28px] sm:text-[32px] font-extrabold text-[#1C1917] tracking-tight">
          Join TN English Academy
        </h1>
        <p className="mt-1 font-editorial text-[14.5px] text-[#57534E]">
          Pick your account type below to get started right away.
        </p>

        {/* Account Type Switcher (0px Square) */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("student")}
            className={
              role === "student"
                ? "tne-btn-primary tne-btn-sm w-full"
                : "tne-btn-secondary tne-btn-sm w-full"
            }
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Student Account
          </button>
          <button
            type="button"
            onClick={() => setRole("teacher")}
            className={
              role === "teacher"
                ? "tne-btn-primary tne-btn-sm w-full"
                : "tne-btn-secondary tne-btn-sm w-full"
            }
          >
            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            Teacher Account
          </button>
        </div>

        <form onSubmit={handleSubmit} autoComplete="on" method="post" className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917] mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Amaya Perera"
                  className="w-full h-11 pl-10 pr-3 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 pl-10 pr-3 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {role === "student" ? (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917] mb-2">
                Pick Your Grade
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {Array.from({ length: 11 }, (_, idx) => idx + 1).map((num) => {
                  const selected = gradeId === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setGradeId(num)}
                      className={`h-10 rounded-none border text-[12px] font-bold tracking-[0.06em] transition-colors ${
                        selected
                          ? "bg-[#C41E2A] border-[#C41E2A] text-white"
                          : "bg-white border-[#DCD4D0] text-[#1C1917] hover:border-[#C41E2A] hover:text-[#C41E2A]"
                      }`}
                    >
                      G{num}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="signup-teacher-code"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917] mb-1.5"
              >
                Teacher Access Code
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-teacher-code"
                  type="password"
                  required
                  value={teacherCode}
                  onChange={(e) => setTeacherCode(e.target.value)}
                  placeholder="Enter academy Teacher Access Code"
                  className="w-full h-11 pl-10 pr-3 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
                />
              </div>
              <p className="mt-1 font-editorial italic text-[12px] text-[#57534E]">
                Default setup code: <strong className="text-[#1C1917]">1234</strong> (change
                anytime in Teacher Portal settings).
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signup-password"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full h-11 pl-10 pr-10 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-none text-[#57534E] hover:text-[#C41E2A]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-confirm"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917] mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-confirm"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full h-11 pl-10 pr-3 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-none bg-[#FDF4F4] border border-[#EBC8CB] px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#C41E2A] shrink-0 rounded-none"
            />
            <span className="font-editorial text-[12.5px] leading-snug text-[#57534E]">
              <strong className="font-display text-[12px] font-bold text-[#1C1917] inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C41E2A]" aria-hidden="true" />
                Keep me signed in on this device
              </strong>
              <br />
              You can also choose whether your browser saves your password securely.
            </span>
          </label>

          {error && (
            <p className="rounded-none text-[13px] font-semibold text-[#C41E2A] bg-[#FDF4F4] border border-[#C41E2A] border-l-[3px] px-4 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="tne-btn-primary tne-btn-lg w-full"
          >
            {loading ? "Creating your account..." : "Create My Account"}
          </button>
        </form>

        <p className="mt-5 text-center font-editorial text-[14px] text-[#57534E]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-display text-[12px] font-bold uppercase tracking-[0.08em] text-[#C41E2A] hover:underline"
          >
            Sign in here →
          </Link>
        </p>
      </div>
    </div>
  );
}
