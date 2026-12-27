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
  const [loggedOutUserId, setLoggedOutUserId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuState, setMenuState] = useState<{ path: string; id: string | null }>({
    path: pathname,
    id: null,
  });
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  const user =
    initialUser && initialUser.userId !== loggedOutUserId ? initialUser : null;
  const openMenu = menuState.path === pathname ? menuState.id : null;
  const mobileOpen = mobileOpenPath === pathname;
  const setOpenMenu = (id: string | null) => setMenuState({ path: pathname, id });
  const toggleMobileOpen = () =>
    setMobileOpenPath((prev) => (prev === pathname ? null : pathname));

  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMenuState((prev) => (prev.id === null ? prev : { ...prev, id: null }));
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuState((prev) => (prev.id === null ? prev : { ...prev, id: null }));
        setMobileOpenPath(null);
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
      setMenuState((prev) => (prev.id === null ? prev : { ...prev, id: null }));
    }, 150);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setLoggedOutUserId(user?.userId ?? "__out__");
      setMobileOpenPath(null);
      setOpenMenu(null);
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
      className={`tne-top-nav tne-nav-slide sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E6DFDB] transition-shadow duration-200 ${
        scrolled ? "shadow-[0_10px_28px_-16px_rgba(28,25,23,0.16)]" : ""
      }`}
    >
      <div className="tne-container h-[72px] flex items-center justify-between gap-4">
        {/* Left: Sharp 0px Square Brand Mark */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <span className="w-[44px] h-[38px] rounded-none bg-[#C41E2A] group-hover:bg-[#991520] transition-colors flex items-center justify-center text-white text-[14px] font-extrabold tracking-[0.12em]">
            TNE
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] sm:text-[16px] font-extrabold text-[#1C1917] tracking-tight group-hover:text-[#C41E2A] transition-colors">
              TN English Academy
            </span>
            <span className="hidden xl:block font-editorial italic text-[11.5px] text-[#57534E]">
              Grades 1–11 Academy
            </span>
          </span>
        </Link>

        {/* Center: Editorial Tracked Navigation Links with 0px Dropdowns */}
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
                      className="w-3 h-3 text-[#78716C] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#C41E2A]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    className="tne-dropdown-pop absolute left-1/2 -translate-x-1/2 top-full pt-3.5 w-[276px] z-50"
                  >
                    <div className="rounded-none bg-white border border-[#E6DFDB] border-t-2 border-t-[#C41E2A] shadow-[0_18px_40px_-14px_rgba(28,25,23,0.16)] overflow-hidden">
                      <div className="px-4 py-2.5 bg-[#FBF8F6] border-b border-[#E6DFDB] flex items-center justify-between">
                        <span className="font-editorial italic text-[13px] text-[#1C1917]">
                          {group.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-none bg-white border border-[#EBC8CB] text-[#C41E2A] text-[10px] font-bold uppercase tracking-[0.12em]">
                          {group.badge}
                        </span>
                      </div>

                      <div className="p-1.5 divide-y divide-[#F2ECE9]">
                        {group.grades.map((grade) => {
                          const gHref = `/grade/${grade.id}`;
                          const gActive = pathname === gHref;
                          return (
                            <Link
                              key={grade.id}
                              role="menuitem"
                              href={gHref}
                              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-none transition-colors ${
                                gActive
                                  ? "bg-[#FDF4F4] text-[#C41E2A]"
                                  : "hover:bg-[#FBF8F6] text-[#1C1917] hover:text-[#C41E2A]"
                              }`}
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-none text-[10.5px] font-bold flex items-center justify-center shrink-0 ${
                                    grade.id >= 10
                                      ? "bg-[#C41E2A] text-white"
                                      : "bg-[#FBF8F6] border border-[#E6DFDB] text-[#C41E2A]"
                                  }`}
                                >
                                  G{grade.id}
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[12.5px] font-bold leading-tight">
                                    Grade {grade.id}
                                  </span>
                                  <span className="block font-editorial italic text-[11.5px] text-[#57534E] truncate">
                                    {grade.title}
                                  </span>
                                </span>
                              </span>
                              {!user && (
                                <Lock
                                  className="w-3 h-3 text-[#78716C] shrink-0"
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
                        className="flex items-center justify-between px-4 py-3 bg-[#C41E2A] hover:bg-[#991520] text-white text-[11px] font-bold uppercase tracking-[0.14em] transition-colors"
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
              <Lock className="w-3 h-3 text-[#78716C] shrink-0" aria-hidden="true" />
            )}
          </Link>
        </nav>

        {/* Right: Crisp Text Link + 0px Square Button */}
        <div className="hidden lg:flex items-center gap-5 shrink-0">
          {user ? (
            <>
              {user.role === "teacher" ? (
                <Link
                  href="/teacher"
                  className={`tne-nav-link text-[#C41E2A] ${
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
                  <BookOpen className="w-4 h-4 text-[#C41E2A] shrink-0" aria-hidden="true" />
                  <span>
                    {firstName} · G{user.gradeId || 1}
                  </span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="tne-btn-secondary tne-btn-sm"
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
              <Link href="/signup" className="tne-btn-primary tne-btn-sm">
                Join Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button (0px Square) */}
        <button
          type="button"
          onClick={toggleMobileOpen}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="lg:hidden w-10 h-10 rounded-none bg-white border border-[#1C1917] hover:bg-[#C41E2A] hover:border-[#C41E2A] hover:text-white transition-colors flex items-center justify-center text-[#1C1917] shrink-0"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Drawer (0px Sharp Editorial) */}
      {mobileOpen && (
        <div className="lg:hidden tne-dropdown-pop border-t border-[#E6DFDB] bg-white shadow-[0_18px_36px_-16px_rgba(28,25,23,0.18)]">
          <div className="tne-container py-5 space-y-4 max-h-[calc(100vh-4.75rem)] overflow-y-auto">
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/"
                className={`rounded-none border px-3.5 py-2.5 text-[12px] font-bold uppercase tracking-[0.1em] flex items-center justify-between ${
                  pathname === "/"
                    ? "bg-[#C41E2A] border-[#C41E2A] text-white"
                    : "bg-white border-[#E6DFDB] text-[#1C1917] hover:border-[#C41E2A]"
                }`}
              >
                <span>Home</span>
              </Link>
              <Link
                href="/timetable"
                className={`rounded-none border px-3.5 py-2.5 text-[12px] font-bold uppercase tracking-[0.1em] flex items-center justify-between ${
                  pathname === "/timetable"
                    ? "bg-[#C41E2A] border-[#C41E2A] text-white"
                    : "bg-white border-[#E6DFDB] text-[#1C1917] hover:border-[#C41E2A]"
                }`}
              >
                <span>Timetable</span>
                {!user && (
                  <Lock className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                )}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {GRADE_DROPDOWNS.map((group) => {
                const active = group.match(pathname);
                return (
                  <Link
                    key={group.id}
                    href={group.hubHref}
                    className={`rounded-none border px-2.5 py-2.5 text-center text-[11px] font-bold uppercase tracking-[0.08em] ${
                      active
                        ? "bg-[#1C1917] border-[#1C1917] text-white"
                        : "bg-[#FBF8F6] border-[#E6DFDB] text-[#1C1917] hover:border-[#C41E2A]"
                    }`}
                  >
                    {group.label}
                  </Link>
                );
              })}
            </div>

            <div>
              <p className="font-editorial italic text-[13px] text-[#57534E] mb-2">
                Jump to Grade {user ? "" : "— sign in required"}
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
                      className={`h-10 rounded-none border text-[12px] font-bold flex items-center justify-center transition-colors ${
                        active
                          ? "bg-[#1C1917] border-[#1C1917] text-white"
                          : isOlevel
                            ? "bg-[#C41E2A] border-[#C41E2A] text-white"
                            : "bg-white border-[#E6DFDB] text-[#1C1917] hover:border-[#C41E2A] hover:text-[#C41E2A]"
                      }`}
                    >
                      G{g}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6DFDB] flex flex-wrap items-center gap-2.5">
              {user ? (
                <>
                  {user.role === "teacher" ? (
                    <Link href="/teacher" className="tne-btn-primary tne-btn-sm flex-1">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                      Teacher Portal
                    </Link>
                  ) : (
                    <Link
                      href={`/grade/${user.gradeId || 1}`}
                      className="tne-btn-primary tne-btn-sm flex-1"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      {firstName} · Grade {user.gradeId || 1}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="tne-btn-secondary tne-btn-sm flex-1"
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
                  <Link href="/signup" className="tne-btn-primary tne-btn-sm flex-1">
                    Join Free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Minimal 2px Crimson Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 bottom-0 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#C41E2A] transition-[width] duration-100 ease-out"
          style={{ width: `${scrollPct}%` }}
        />
      </div>
    </header>
  );
}
