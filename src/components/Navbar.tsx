"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  Home,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home, protected: false, match: (p: string) => p === "/" },
  {
    href: "/primary",
    label: "Grades 1–5",
    icon: BookOpen,
    protected: true,
    match: (p: string) => p === "/primary" || /^\/grade\/[1-5]$/.test(p),
  },
  {
    href: "/junior",
    label: "Grades 6–9",
    icon: BookOpen,
    protected: true,
    match: (p: string) => p === "/junior" || /^\/grade\/[6-9]$/.test(p),
  },
  {
    href: "/o-level",
    label: "O-Level",
    icon: Sparkles,
    protected: true,
    match: (p: string) => p === "/o-level" || /^\/grade\/1[01]$/.test(p),
  },
  {
    href: "/timetable",
    label: "Timetable",
    icon: CalendarDays,
    protected: true,
    match: (p: string) => p === "/timetable",
  },
];

interface NavbarProps {
  initialUser: SessionUser | null;
}

export default function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const firstName = user?.fullName.split(" ")[0] || "Account";

  return (
    <header className="sticky top-0 z-40 h-[82px] bg-white/90 backdrop-blur-md border-b-2 border-[#F1E5E5]">
      <div className="tne-container h-full flex items-center justify-between gap-3">
        {/* Brand Logo: TNE */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 shrink-0 group"
        >
          <span className="w-[56px] h-[44px] rounded-[14px] bg-gradient-to-b from-[#DC2626] to-[#B91C1C] border-2 border-[#991B1B] shadow-[0_4px_0_0_#7F1D1D] group-hover:-translate-y-0.5 transition-transform flex items-center justify-center text-white text-[18px] font-black tracking-[0.5px]">
            TNE
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[17px] font-black text-[#111827] tracking-tight">
              TN English Academy
            </span>
            <span className="text-[11px] font-bold text-[#6B7280]">
              Grades 1 – 11 · Easy Student Hub
            </span>
          </span>
        </Link>

        {/* Desktop Navigation Pills */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            const showLock = item.protected && !user;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 h-10 rounded-full inline-flex items-center gap-1.5 text-[13.5px] transition-all whitespace-nowrap border-2 ${
                  active
                    ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C] font-extrabold shadow-[0_3px_0_0_#FCA5A5]"
                    : "border-transparent text-[#111827] font-bold hover:bg-[#FEF2F2]/70 hover:text-[#B91C1C]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {item.label}
                {showLock && (
                  <Lock className="w-3 h-3 text-[#9CA3AF] ml-0.5" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              {user.role === "teacher" ? (
                <Link
                  href="/teacher"
                  className="tne-btn-primary tne-btn-sm whitespace-nowrap"
                >
                  <GraduationCap className="w-4 h-4" aria-hidden="true" />
                  Teacher Portal
                </Link>
              ) : (
                <Link
                  href={`/grade/${user.gradeId || 1}`}
                  className="tne-btn-soft tne-btn-sm whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  {firstName} · Grade {user.gradeId || 1}
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="tne-btn-secondary tne-btn-sm whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="tne-btn-soft tne-btn-sm whitespace-nowrap">
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                Sign In
              </Link>
              <Link href="/signup" className="tne-btn-primary tne-btn-sm whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Join Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-2xl border-2 border-[#EFE3E3] bg-white text-[#111827] shadow-[0_3px_0_0_#E5D4D4] active:translate-y-0.5"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b-2 border-[#F1E5E5] shadow-xl">
          <div className="tne-container py-5 space-y-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = item.match(pathname);
                const Icon = item.icon;
                const showLock = item.protected && !user;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-2.5 rounded-2xl text-[14px] flex items-center justify-between transition-colors ${
                      active
                        ? "bg-[#FEF2F2] text-[#B91C1C] font-extrabold border-2 border-[#FECACA]"
                        : "text-[#111827] font-bold hover:bg-[#F9FAFB]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {item.label}
                    </span>
                    {showLock && (
                      <Lock className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#EFE3E3] flex flex-col gap-2.5">
              {user ? (
                <>
                  {user.role === "teacher" ? (
                    <Link
                      href="/teacher"
                      onClick={() => setMobileOpen(false)}
                      className="tne-btn-primary w-full"
                    >
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                      Teacher Portal
                    </Link>
                  ) : (
                    <Link
                      href={`/grade/${user.gradeId || 1}`}
                      onClick={() => setMobileOpen(false)}
                      className="tne-btn-soft w-full"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      Open My Grade ({user.gradeId || 1})
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="tne-btn-secondary w-full"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="tne-btn-soft w-full"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    Sign In (Student / Teacher)
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="tne-btn-primary w-full"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    Create Free Account
                  </Link>
                </>
              )}
            </div>

            {user && (
              <div className="pt-3 border-t border-[#EFE3E3]">
                <p className="text-[11px] font-extrabold tracking-wide text-[#B91C1C] mb-2">
                  QUICK JUMP · GRADES 1–11
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 11 }, (_, idx) => idx + 1).map((num) => (
                    <Link
                      key={num}
                      href={`/grade/${num}`}
                      onClick={() => setMobileOpen(false)}
                      className={
                        num >= 10
                          ? "tne-grade-btn-olevel min-h-[42px] text-[13px]"
                          : "tne-grade-btn min-h-[42px] text-[13px]"
                      }
                    >
                      G{num}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
