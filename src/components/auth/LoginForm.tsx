"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

interface LoginFormProps {
  initialRole?: UserRole;
  nextPath?: string | null;
}

export default function LoginForm({ initialRole = "student", nextPath }: LoginFormProps) {
  const router = useRouter();
  const [roleTab, setRoleTab] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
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

      const fallback =
        json.user.role === "teacher"
          ? "/teacher"
          : `/grade/${json.user.gradeId || 1}`;
      const destination =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : fallback;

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
      {/* Left Visual Showcase Panel */}
      <div className="lg:col-span-6 relative bg-[#1C1917] border-b lg:border-b-0 lg:border-r border-[#E6DFDB] flex flex-col justify-between">
        <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] overflow-hidden">
          <img
            src="/images/tne-learning-outdoor.jpg"
            alt="TN English Academy teacher and student learning together outdoors"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-[#1C1917]/15 to-transparent" />

          <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-3.5 h-8 rounded-none bg-white border border-[#E6DFDB] text-[#1C1917] text-[10.5px] font-bold uppercase tracking-[0.12em]">
            <GraduationCap className="w-3.5 h-3.5 text-[#C41E2A]" aria-hidden="true" />
            TNE Academy · Grades 1–11
          </div>

          <div className="absolute inset-x-5 bottom-5">
            <div className="rounded-none bg-white p-3 border border-[#E6DFDB] flex items-center gap-3.5 shadow-[0_14px_30px_-14px_rgba(28,25,23,0.45)]">
              <img
                src="/images/tne-home-hero.jpg"
                alt="TNE Academy classroom banner preview"
                className="w-24 h-14 object-contain bg-white border border-[#E6DFDB] shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-[13.5px] font-extrabold text-[#1C1917] leading-snug">
                  Learn · Grow · Imagine
                </p>
                <p className="font-editorial italic text-[12px] text-[#57534E] leading-snug">
                  Sign in to unlock your class notes, PDFs, homework &amp; quizzes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Editorial Sign-In Form */}
      <div className="lg:col-span-6 p-7 sm:p-10 bg-white">
        <div className="flex items-center justify-between gap-2">
          <p className="tne-eyebrow inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Member Login
          </p>
          <Link
            href="/"
            className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#57534E] hover:text-[#C41E2A] transition-colors"
          >
            ← Back Home
          </Link>
        </div>

        <h1 className="mt-3 font-display text-[28px] sm:text-[32px] font-extrabold text-[#1C1917] tracking-tight">
          Welcome Back
        </h1>
        <p className="mt-1.5 font-editorial text-[14.5px] text-[#57534E]">
          Choose Student or Teacher below and sign in to continue.
        </p>

        {nextPath && (
          <div className="mt-4 rounded-none bg-[#FDF4F4] border border-[#EBC8CB] border-l-[3px] border-l-[#C41E2A] px-4 py-2.5 text-[13px] font-medium text-[#1C1917]">
            Please sign in first to open{" "}
            <span className="text-[#C41E2A] font-bold underline">{nextPath}</span>.
          </div>
        )}

        {/* Role Toggle Buttons (0px Square) */}
        <div className="mt-6 grid grid-cols-2 gap-3" role="tablist" aria-label="Account role">
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === "student"}
            onClick={() => setRoleTab("student")}
            className={
              roleTab === "student"
                ? "tne-btn-primary tne-btn-sm w-full"
                : "tne-btn-secondary tne-btn-sm w-full"
            }
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Student
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === "teacher"}
            onClick={() => setRoleTab("teacher")}
            className={
              roleTab === "teacher"
                ? "tne-btn-primary tne-btn-sm w-full"
                : "tne-btn-secondary tne-btn-sm w-full"
            }
          >
            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            Teacher
          </button>
        </div>

        <form onSubmit={handleSubmit} autoComplete="on" method="post" className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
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
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  roleTab === "teacher" ? "teacher@tneacademy.com" : "student@example.com"
                }
                className="w-full h-11 pl-10 pr-4 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium text-[#1C1917] focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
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
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 pl-10 pr-11 rounded-none border border-[#DCD4D0] bg-[#FBF8F6] text-[14px] font-medium text-[#1C1917] focus:border-[#C41E2A] focus:bg-white outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-none text-[#57534E] hover:text-[#C41E2A]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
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
              Leave unchecked on shared/school computers — your browser can still choose
              whether to save your password.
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
            {loading
              ? "Signing in..."
              : `Sign In as ${roleTab === "teacher" ? "Teacher" : "Student"}`}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        {roleTab === "teacher" && (
          <div className="mt-5 rounded-none bg-[#FBF8F6] border border-[#E6DFDB] px-4 py-3 font-editorial text-[12.5px] text-[#57534E]">
            <strong className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-[#1C1917]">
              Default Teacher Login:
            </strong>{" "}
            <code className="text-[#C41E2A] font-semibold">teacher@tneacademy.com</code> /{" "}
            <code className="text-[#C41E2A] font-semibold">teacher123</code> (change anytime in
            Teacher Portal settings).
          </div>
        )}

        <p className="mt-6 text-center font-editorial text-[14px] text-[#57534E]">
          New to TN English Academy?{" "}
          <Link
            href={roleTab === "teacher" ? "/signup?role=teacher" : "/signup"}
            className="font-display text-[12px] font-bold uppercase tracking-[0.08em] text-[#C41E2A] hover:underline"
          >
            Create a free account →
          </Link>
        </p>
      </div>
    </div>
  );
}
