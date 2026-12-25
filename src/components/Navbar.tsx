"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  GraduationCap,
  Lock,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/types";

interface GradeDropdownItem {
  id: string;
  label: string;
  hubHref: string;
  hubLabel: string;
  badge: string;
  match: (p: string) => boolean;
  grades: { id: number; title: string }[];
}

const GRADE_DROPDOWNS: GradeDropdownItem[] = [
  {
    id: "primary",
    label: "Grades 1–5",
    hubHref: "/primary",
    hubLabel: "Open Primary Hub",
    badge: "Primary",
    match: (p) => p === "/primary" || /^\/grade\/[1-5]$/.test(p),
    grades: [
      { id: 1, title: "Phonics & ABCs" },
      { id: 2, title: "Reading & Words" },
      { id: 3, title: "Basic Grammar" },
      { id: 4, title: "Sentences & Stories" },
      { id: 5, title: "Scholarship Prep" },
    ],
  },
  {
    id: "junior",
    label: "Grades 6–9",
    hubHref: "/junior",
    hubLabel: "Open Junior Hub",
    badge: "Junior",
    match: (p) => p === "/junior" || /^\/grade\/[6-9]$/.test(p),
    grades: [
      { id: 6, title: "Tenses & Articles" },
      { id: 7, title: "Active & Passive" },
      { id: 8, title: "Essay Writing" },
      { id: 9, title: "Term Test Prep" },
    ],
  },
  {
    id: "olevel",
    label: "O-Level",
    hubHref: "/o-level",
    hubLabel: "Open O-Level Hub",
    badge: "Exam",
    match: (p) => p === "/o-level" || /^\/grade\/1[01]$/.test(p),
    grades: [
      { id: 10, title: "O-Level Core Syllabus" },
      { id: 11, title: "Past Papers & Revision" },
    ],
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
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  // Close menus on route navigation
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  // Track scroll elevation and red progress bar
  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 12);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollPct(Math.min(100, Math.max(0, (y / docHeight) * 100)));
      } else {
        setScrollPct(0);
      }
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [pathname]);

  // Close dropdown on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleHoverOpen = (id: string) => {
    clearCloseTimer();
    setOpenMenu(id);
  };

  const handleHoverClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 150);
  };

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
    <header
      ref={navRef}
      className={`tne-top-nav tne-nav-slide sticky top-0 z-50 bg-white/95 backdrop-blur-md transition-[box-shadow,border-color] duration-200 ${
        scrolled
          ? "border-b-2 border-[#111827] shadow-[0_6px_24px_-12px_rgba(17,24,39,0.18)]"
          : "border-b border-[#111827]/12"
      }`}
    >
      <div className="tne-container h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-[44px] h-[36px] rounded-[10px] bg-[#DC2626] border-2 border-[#111827] shadow-[2.5px_2.5px_0_0_#111827] group-hover:-rotate-3 group-hover:scale-105 transition-transform duration-200 flex items-center justify-center text-white text-[15px] font-black tracking-[0.5px]">
            TNE
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] sm:text-[16px] font-black text-[#111827] tracking-tight group-hover:text-[#DC2626] transition-colors">
              TN English Academy
            </span>
            <span className="hidden xl:block text-[10.5px] font-bold text-[#6B7280]">
              Grades 1–11 Student Hub
            </span>
          </span>
        </Link>

        {/* Center: Reference-Style Links with Animated Grade Dropdowns */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          <Link
            href="/"
            className={`tne-nav-link ${pathname === "/" ? "tne-nav-link-active" : ""}`}
          >
            Home
          </Link>

          {GRADE_DROPDOWNS.map((group) => {
            const isOpen = openMenu === group.id;
            const isActive = group.match(pathname);
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => handleHoverOpen(group.id)}
                onMouseLeave={handleHoverClose}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(isOpen ? null : group.id)}
                  className={`tne-nav-link cursor-pointer ${
                    isActive || isOpen ? "tne-nav-link-active" : ""
                  }`}
                >
                  <span>{group.label}</span>
                  {!user && (
                    <Lock
                      className="w-3 h-3 text-[#6B7280] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#DC2626]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    className="tne-dropdown-pop absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[272px] z-50"
                  >
                    <div className="rounded-2xl bg-white border-2 border-[#111827] shadow-[6px_6px_0_0_#111827] overflow-hidden">
                      <div className="px-4 py-2.5 bg-[#FAFAFA] border-b-2 border-[#111827]/10 flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#111827]">
                          {group.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-[10px] font-black">
                          {group.badge}
                        </span>
                      </div>

                      <div className="p-2 space-y-1">
                        {group.grades.map((grade) => {
                          const gHref = `/grade/${grade.id}`;
                          const gActive = pathname === gHref;
                          return (
                            <Link
                              key={grade.id}
                              role="menuitem"
                              href={gHref}
                              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all duration-150 ${
                                gActive
                                  ? "bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C]"
                                  : "border-transparent hover:bg-[#FEF2F2] hover:border-[#111827] hover:translate-x-0.5 text-[#111827]"
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-lg border-[1.5px] border-[#111827] text-[11px] font-black flex items-center justify-center shrink-0 ${
                                    grade.id >= 10
                                      ? "bg-[#DC2626] text-white"
                                      : "bg-[#111827] text-white"
                                  }`}
                                >
                                  G{grade.id}
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-extrabold leading-tight">
                                    Grade {grade.id}
                                  </span>
                                  <span className="block text-[11px] font-semibold text-[#6B7280] truncate">
                                    {grade.title}
                                  </span>
                                </span>
                              </span>
                              {!user && (
                                <Lock
                                  className="w-3 h-3 text-[#6B7280] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </Link>
                          );
                        })}
                      </div>

                      <Link
                        role="menuitem"
                        href={group.hubHref}
                        className="flex items-center justify-between px-4 py-2.5 bg-[#111827] hover:bg-[#DC2626] text-white text-[12px] font-extrabold transition-colors"
                      >
                        <span>{group.hubLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            href="/timetable"
            className={`tne-nav-link ${
              pathname === "/timetable" ? "tne-nav-link-active" : ""
            }`}
          >
            <span>Timetable</span>
            {!user && (
              <Lock className="w-3 h-3 text-[#6B7280] shrink-0" aria-hidden="true" />
            )}
          </Link>
        </nav>

        {/* Right: Reference-Style "Sign in" Text Link + Crisp Outlined Pill */}
        <div className="hidden lg:flex items-center gap-5 shrink-0">
          {user ? (
            <>
              {user.role === "teacher" ? (
                <Link
                  href="/teacher"
                  className={`tne-nav-link text-[#DC2626] ${
                    pathname.startsWith("/teacher") ? "tne-nav-link-active" : ""
                  }`}
                >
                  <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Teacher Portal</span>
                </Link>
              ) : (
                <Link
                  href={`/grade/${user.gradeId || 1}`}
                  className={`tne-nav-link ${
                    pathname === `/grade/${user.gradeId || 1}`
                      ? "tne-nav-link-active"
                      : ""
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                  <span>
                    {firstName} · G{user.gradeId || 1}
                  </span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="tne-pill-cta"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`tne-nav-link ${
                  pathname === "/login" ? "tne-nav-link-active" : ""
                }`}
              >
                Sign in
              </Link>
              <Link href="/signup" className="tne-pill-cta">
                Join Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="lg:hidden w-10 h-10 rounded-xl bg-white border-2 border-[#111827] shadow-[2.5px_2.5px_0_0_#111827] hover:bg-[#FEF2F2] active:translate-y-0.5 transition-all flex items-center justify-center text-[#111827] shrink-0"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden tne-dropdown-pop border-t-2 border-[#111827] bg-white shadow-[0_14px_30px_-10px_rgba(17,24,39,0.22)]">
          <div className="tne-container py-4 space-y-4 max-h-[calc(100vh-4.5rem)] overflow-y-auto">
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/"
                className={`rounded-xl border-2 border-[#111827] px-3.5 py-2.5 text-[13.5px] font-extrabold flex items-center justify-between ${
                  pathname === "/"
                    ? "bg-[#DC2626] text-white shadow-[2.5px_2.5px_0_0_#111827]"
                    : "bg-white text-[#111827] hover:bg-[#FEF2F2]"
                }`}
              >
                <span>Home</span>
              </Link>
              <Link
                href="/timetable"
                className={`rounded-xl border-2 border-[#111827] px-3.5 py-2.5 text-[13.5px] font-extrabold flex items-center justify-between ${
                  pathname === "/timetable"
                    ? "bg-[#DC2626] text-white shadow-[2.5px_2.5px_0_0_#111827]"
                    : "bg-white text-[#111827] hover:bg-[#FEF2F2]"
                }`}
              >
                <span>Timetable</span>
                {!user && (
                  <Lock className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                )}
              </Link>
            </div>

            {/* Section Hub Shortcuts */}
            <div className="grid grid-cols-3 gap-2">
              {GRADE_DROPDOWNS.map((group) => {
                const active = group.match(pathname);
                return (
                  <Link
                    key={group.id}
                    href={group.hubHref}
                    className={`rounded-xl border-2 border-[#111827] px-2.5 py-2 text-center text-[12px] font-extrabold ${
                      active
                        ? "bg-[#111827] text-white shadow-[2px_2px_0_0_#DC2626]"
                        : "bg-[#FAFAFA] text-[#111827] hover:bg-[#FEF2F2]"
                    }`}
                  >
                    {group.label}
                  </Link>
                );
              })}
            </div>

            {/* Grade 1–11 Quick Grid */}
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#6B7280] mb-2">
                Jump to Grade {user ? "" : "· Sign in required"}
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {Array.from({ length: 11 }, (_, idx) => idx + 1).map((g) => {
                  const gHref = `/grade/${g}`;
                  const active = pathname === gHref;
                  const isOlevel = g >= 10;
                  return (
                    <Link
                      key={g}
                      href={gHref}
                      className={`h-10 rounded-xl border-2 border-[#111827] text-[12.5px] font-black flex items-center justify-center transition-transform active:scale-95 ${
                        active
                          ? "bg-[#111827] text-white shadow-[2px_2px_0_0_#DC2626]"
                          : isOlevel
                            ? "bg-[#DC2626] text-white"
                            : "bg-white text-[#111827] hover:bg-[#FEF2F2]"
                      }`}
                    >
                      G{g}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Mobile Auth Actions */}
            <div className="pt-3 border-t border-[#111827]/12 flex flex-wrap items-center gap-2.5">
              {user ? (
                <>
                  {user.role === "teacher" ? (
                    <Link
                      href="/teacher"
                      className="tne-btn-soft tne-btn-sm flex-1"
                    >
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                      Teacher Portal
                    </Link>
                  ) : (
                    <Link
                      href={`/grade/${user.gradeId || 1}`}
                      className="tne-btn-soft tne-btn-sm flex-1"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      {firstName} · Grade {user.gradeId || 1}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="tne-pill-cta flex-1"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="tne-btn-secondary tne-btn-sm flex-1">
                    Sign in
                  </Link>
                  <Link href="/signup" className="tne-pill-cta flex-1">
                    Join Free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Animated Red Scroll Progress Bar along bottom edge */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 bottom-0 h-[2.5px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#DC2626] transition-[width] duration-100 ease-out"
          style={{ width: `${scrollPct}%` }}
        />
      </div>
    </header>
  );
}
