"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Home,
  Lock,
  LogIn,
  LogOut,
  UserPlus,
} from "lucide-react";
import type { SessionUser } from "@/lib/types";

const DOCK_ITEMS = [
  {
    href: "/",
    label: "Home",
    mobileLabel: "Home",
    icon: Home,
    protected: false,
    match: (p: string) => p === "/",
  },
  {
    href: "/primary",
    label: "Grades 1–5",
    mobileLabel: "1–5",
    icon: BookOpen,
    protected: true,
    match: (p: string) => p === "/primary" || /^\/grade\/[1-5]$/.test(p),
  },
  {
    href: "/junior",
    label: "Grades 6–9",
    mobileLabel: "6–9",
    icon: BookOpen,
    protected: true,
    match: (p: string) => p === "/junior" || /^\/grade\/[6-9]$/.test(p),
  },
  {
    href: "/o-level",
    label: "O-Level",
    mobileLabel: "O/L",
    icon: Award,
    protected: true,
    match: (p: string) => p === "/o-level" || /^\/grade\/1[01]$/.test(p),
  },
  {
    href: "/timetable",
    label: "Timetable",
    mobileLabel: "Time",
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
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const firstName = user?.fullName.split(" ")[0] || "Account";

  const quickHref =
    user?.role === "teacher"
      ? "/teacher"
      : user
        ? `/grade/${user.gradeId || 1}`
        : "/login";
  const quickActive =
    user?.role === "teacher"
      ? pathname.startsWith("/teacher")
      : user
        ? pathname === `/grade/${user.gradeId || 1}`
        : pathname === "/login" || pathname === "/signup";

  return (
    <>
      {/* Clean Editorial Top Bar (Strict Red / White / Black) */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b-2 border-[#111827]/10">
        <div className="tne-container h-full flex items-center justify-between gap-3">
          {/* Brand Logo: TNE */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <span className="w-[48px] h-[38px] sm:w-[52px] sm:h-[40px] rounded-[11px] bg-[#DC2626] border-2 border-[#111827] shadow-[3px_3px_0_0_#111827] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex items-center justify-center text-white text-[16px] sm:text-[17px] font-black tracking-[0.5px]">
              TNE
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[15px] sm:text-[17px] font-black text-[#111827] tracking-tight">
                TN English Academy
              </span>
              <span className="hidden sm:block text-[11px] font-bold text-[#6B7280]">
                Grades 1 – 11 · Easy Student Hub
              </span>
            </span>
          </Link>

          {/* Right Auth Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <>
                {user.role === "teacher" ? (
                  <Link
                    href="/teacher"
                    className="tne-btn-soft tne-btn-sm whitespace-nowrap"
                  >
                    <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Teacher Portal</span>
                    <span className="sm:hidden">Admin</span>
                  </Link>
                ) : (
                  <Link
                    href={`/grade/${user.gradeId || 1}`}
                    className="tne-btn-soft tne-btn-sm whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {firstName} · Grade {user.gradeId || 1}
                    </span>
                    <span className="sm:hidden">G{user.gradeId || 1}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="tne-btn-secondary tne-btn-sm whitespace-nowrap"
                  aria-label="Log Out"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="tne-btn-secondary tne-btn-sm whitespace-nowrap">
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="tne-btn-primary tne-btn-sm whitespace-nowrap hidden sm:inline-flex"
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  Join Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Floating Bottom-Center Smoked Black Glass Navigation Dock with Red Frame */}
      <nav
        aria-label="Primary floating navigation"
        className="tne-glass-dock tne-dock-rise fixed bottom-4 sm:bottom-5 left-1/2 z-50 max-w-[calc(100vw-1rem)] rounded-full px-1.5 sm:px-2.5 py-1.5 sm:py-2 flex items-center gap-0.5 sm:gap-1.5 overflow-x-auto"
      >
        {DOCK_ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          const showLock = item.protected && !user;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${
                active ? "tne-glass-dock-item-active" : "tne-glass-dock-item"
              } px-2.5 sm:px-3.5 text-[12px] sm:text-[13px]`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{item.label}</span>
              <span className="md:hidden">{item.mobileLabel}</span>
              {showLock && !active && (
                <Lock className="hidden sm:inline w-3 h-3 text-white/55" aria-hidden="true" />
              )}
            </Link>
          );
        })}

        <span
          aria-hidden="true"
          className="h-7 w-[1.5px] bg-white/25 mx-0.5 sm:mx-1 shrink-0 rounded-full"
        />

        <Link
          href={quickHref}
          className={`${
            quickActive ? "tne-glass-dock-item-active" : "tne-glass-dock-item"
          } px-2.5 sm:px-3.5 text-[12px] sm:text-[13px]`}
        >
          {user?.role === "teacher" ? (
            <>
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Admin</span>
            </>
          ) : user ? (
            <>
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>My G{user.gradeId || 1}</span>
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Login</span>
            </>
          )}
        </Link>
      </nav>
    </>
  );
}
