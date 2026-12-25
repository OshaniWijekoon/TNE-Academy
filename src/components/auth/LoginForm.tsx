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
    <div className="tne-card grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
      {/* Left Visual Showcase Panel */}
      <div className="lg:col-span-6 relative bg-[#111827] border-b-2 lg:border-b-0 lg:border-r-2 border-[#111827] flex flex-col justify-between">
        <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] overflow-hidden">
          <img
            src="/images/tne-learning-outdoor.jpg"
            alt="TN English Academy teacher and student learning together outdoors"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/85 via-[#000000]/20 to-transparent" />

          <div className="absolute top-5 left-5 inline-flex items-center gap-1.5 px-3.5 h-8 rounded-lg bg-white border-2 border-[#111827] shadow-[3px_3px_0_0_#DC2626] text-[#111827] text-[12px] font-black">
            <GraduationCap className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
            TNE Academy · Grades 1–11
          </div>

          <div className="absolute inset-x-5 bottom-5 flex flex-col gap-3">
            <div className="rounded-xl bg-white p-3 border-2 border-[#111827] shadow-[4px_4px_0_0_#DC2626] flex items-center gap-3">
              <img
                src="/images/tne-home-hero.jpg"
                alt="TNE Academy classroom banner preview"
                className="w-24 h-14 object-cover rounded-lg border border-[#111827]/20 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[14px] font-black text-[#111827] leading-snug">
                  Learn · Grow · Imagine
                </p>
                <p className="text-[12px] text-[#374151] leading-snug">
                  Sign in to unlock your class notes, PDFs, homework &amp; quizzes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Form Panel */}
      <div className="lg:col-span-6 p-7 sm:p-10 bg-white">
        <div className="flex items-center justify-between gap-2">
          <span className="tne-hashtag bg-[#FEF2F2] text-[#DC2626] text-[11px]">
            <Lock className="w-3 h-3" aria-hidden="true" />
            #MemberLogin
          </span>
          <Link href="/" className="text-[12px] font-extrabold text-[#111827] hover:text-[#DC2626]">
            ← Back Home
          </Link>
        </div>

        <h1 className="mt-4 text-[28px] sm:text-[32px] font-black text-[#111827] tracking-tight">
          Welcome Back!
        </h1>
        <p className="mt-1.5 text-[14px] text-[#374151]">
          Choose Student or Teacher below and sign in to continue.
        </p>

        {nextPath && (
          <div className="mt-4 rounded-xl bg-[#FEF2F2] border-2 border-[#111827] shadow-[3px_3px_0_0_#DC2626] px-4 py-2.5 text-[13px] font-bold text-[#111827]">
            Please sign in first to open{" "}
            <span className="text-[#DC2626] underline">{nextPath}</span>.
          </div>
        )}

        {/* Role Toggle Buttons */}
        <div className="mt-6 grid grid-cols-2 gap-3" role="tablist" aria-label="Account role">
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === "student"}
            onClick={() => setRoleTab("student")}
            className={
              roleTab === "student"
                ? "tne-btn-primary w-full text-[14px]"
                : "tne-btn-secondary w-full text-[14px]"
            }
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Student
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === "teacher"}
            onClick={() => setRoleTab("teacher")}
            className={
              roleTab === "teacher"
                ? "tne-btn-primary w-full text-[14px]"
                : "tne-btn-secondary w-full text-[14px]"
            }
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            Teacher
          </button>
        </div>

        {/* Standard browser-password-manager friendly form */}
        <form onSubmit={handleSubmit} autoComplete="on" method="post" className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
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
                className="w-full h-12 pl-11 pr-4 rounded-2xl border-2 border-[#E5E7EB] bg-[#FAFAFA] text-[14px] font-semibold text-[#111827] focus:border-[#B91C1C] focus:bg-white outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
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
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-12 pl-11 pr-12 rounded-2xl border-2 border-[#E5E7EB] bg-[#FAFAFA] text-[14px] font-semibold text-[#111827] focus:border-[#B91C1C] focus:bg-white outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#6B7280] hover:text-[#B91C1C]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Save password / Keep me signed in control */}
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
              Leave unchecked on shared/school computers — your browser can still choose
              whether to save your password.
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
            {loading ? "Signing in..." : `Sign In as ${roleTab === "teacher" ? "Teacher" : "Student"}`}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        {roleTab === "teacher" && (
          <div className="mt-5 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] px-4 py-3 text-[12px] text-[#4B5563]">
            <strong className="text-[#111827]">Default Teacher Login:</strong>{" "}
            <code className="text-[#B91C1C] font-bold">teacher@tneacademy.com</code> /{" "}
            <code className="text-[#B91C1C] font-bold">teacher123</code> (change anytime in
            Teacher Portal settings).
          </div>
        )}

        <p className="mt-6 text-center text-[13.5px] font-semibold text-[#4B5563]">
          New to TN English Academy?{" "}
          <Link
            href={roleTab === "teacher" ? "/signup?role=teacher" : "/signup"}
            className="text-[#B91C1C] font-extrabold hover:underline"
          >
            Create a free account →
          </Link>
        </p>
      </div>
    </div>
  );
}
