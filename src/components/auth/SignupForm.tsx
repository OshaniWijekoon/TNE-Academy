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
    <div className="tne-card grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
      {/* Left Visual Showcase Panel (full classroom banner + benefits) */}
      <div className="lg:col-span-5 bg-[#DC2626] border-b-2 lg:border-b-0 lg:border-r-2 border-[#111827] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3.5 h-7 rounded-lg bg-white border-2 border-[#111827] shadow-[2px_2px_0_0_#111827] text-[#111827] text-[11px] font-black tracking-wide">
            <GraduationCap className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
            JOIN TNE ACADEMY
          </span>
          <h2 className="mt-4 text-[26px] font-black leading-tight">
            Your Grades 1–11 English Hub Awaits
          </h2>
          <p className="mt-2 text-[14px] text-[#FEF2F2] leading-relaxed">
            Create your free account in 30 seconds to open lessons, download printable PDFs,
            and check your English progress.
          </p>
        </div>

        {/* Full uncropped classroom banner */}
        <div className="rounded-2xl bg-white p-2 border-2 border-[#111827] shadow-[5px_5px_0_0_#111827] overflow-hidden">
          <img
            src="/images/tne-home-hero.jpg"
            alt="TNE Academy English Academy For Grades 1–11 Join Us"
            className="w-full h-auto object-contain rounded-xl bg-white"
          />
        </div>

        <ul className="space-y-3 text-[13.5px] font-bold">
          <li className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#111827] border border-white/40 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-white" aria-hidden="true" />
            </span>
            Instant PDF Notes &amp; Past Papers
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#111827] border border-white/40 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 text-white" aria-hidden="true" />
            </span>
            Weekly Homework Checklist Tracker
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#111827] border border-white/40 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4 text-white" aria-hidden="true" />
            </span>
            Auto-Graded English Quizzes
          </li>
        </ul>
      </div>

      {/* Right Sign-Up Form Panel */}
      <div className="lg:col-span-7 p-7 sm:p-10 bg-white">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 h-7 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[11px] font-extrabold tracking-wide border border-[#FECACA]">
            CREATE ACCOUNT
          </span>
          <Link href="/" className="text-[12px] font-bold text-[#6B7280] hover:text-[#B91C1C]">
            ← Back Home
          </Link>
        </div>

        <h1 className="mt-3.5 text-[28px] sm:text-[32px] font-black text-[#111827] tracking-tight">
          Join TN English Academy
        </h1>
        <p className="mt-1 text-[14px] text-[#4B5563]">
          Pick your account type below to get started right away.
        </p>

        {/* Account Type Switcher */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("student")}
            className={
              role === "student"
                ? "tne-btn-primary w-full text-[13.5px]"
                : "tne-btn-secondary w-full text-[13.5px]"
            }
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Student Account
          </button>
          <button
            type="button"
            onClick={() => setRole("teacher")}
            className={
              role === "teacher"
                ? "tne-btn-primary w-full text-[13.5px]"
                : "tne-btn-secondary w-full text-[13.5px]"
            }
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            Teacher Account
          </button>
        </div>

        <form onSubmit={handleSubmit} autoComplete="on" method="post" className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block text-[13px] font-extrabold text-[#111827] mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2"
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
                  className="w-full h-11 pl-11 pr-3 rounded-2xl border-2 border-[#E5E7EB] bg-[#FAFAFA] text-[14px] font-semibold focus:border-[#B91C1C] focus:bg-white outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-[13px] font-extrabold text-[#111827] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2"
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
                  className="w-full h-11 pl-11 pr-3 rounded-2xl border-2 border-[#E5E7EB] bg-[#FAFAFA] text-[14px] font-semibold focus:border-[#B91C1C] focus:bg-white outline-none"
                />
              </div>
            </div>
          </div>

          {role === "student" ? (
            <div>
              <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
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
                      className={`h-10 rounded-xl border-2 text-[13px] font-extrabold transition-all ${
                        selected
                          ? "bg-[#B91C1C] border-[#991B1B] text-white shadow-[0_3px_0_0_#7F1D1D] -translate-y-0.5"
                          : "bg-white border-[#EFE3E3] text-[#111827] hover:border-[#FCA5A5] hover:text-[#B91C1C]"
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
                className="block text-[13px] font-extrabold text-[#111827] mb-1.5"
              >
                Teacher Access Code
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-teacher-code"
                  type="password"
                  required
                  value={teacherCode}
                  onChange={(e) => setTeacherCode(e.target.value)}
                  placeholder="Enter academy Teacher Access Code"
                  className="w-full h-11 pl-11 pr-3 rounded-2xl border-2 border-[#E5E7EB] bg-[#FAFAFA] text-[14px] font-semibold focus:border-[#B91C1C] focus:bg-white outline-none"
                />
              </div>
              <p className="mt-1 text-[11.5px] text-[#6B7280]">
                Default setup code: <strong className="text-[#111827]">1234</strong> (change
                anytime in Teacher Portal settings).
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signup-password"
                className="block text-[13px] font-extrabold text-[#111827] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2"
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
                  className="w-full h-11 pl-11 pr-10 rounded-2xl border-2 border-[#E5E7EB] bg-[#FAFAFA] text-[14px] font-semibold focus:border-[#B91C1C] focus:bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#B91C1C]"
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
                className="block text-[13px] font-extrabold text-[#111827] mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2"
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
                  className="w-full h-11 pl-11 pr-3 rounded-2xl border-2 border-[#E5E7EB] bg-[#FAFAFA] text-[14px] font-semibold focus:border-[#B91C1C] focus:bg-white outline-none"
                />
              </div>
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-2xl bg-[#FFF7F7] border border-[#FECACA] px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#B91C1C] shrink-0"
            />
            <span className="text-[12.5px] leading-snug text-[#4B5563]">
              <strong className="text-[#111827] inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B91C1C]" aria-hidden="true" />
                Keep me signed in on this device
              </strong>
              <br />
              You can also choose whether your browser saves your password securely.
            </span>
          </label>

          {error && (
            <p className="text-[13px] font-bold text-[#B91C1C] bg-[#FEF2F2] border-2 border-[#FECACA] rounded-2xl px-4 py-2.5">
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

        <p className="mt-5 text-center text-[13.5px] font-semibold text-[#4B5563]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#B91C1C] font-extrabold hover:underline">
            Sign in here →
          </Link>
        </p>
      </div>
    </div>
  );
}
