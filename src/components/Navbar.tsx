"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  {
    href: "/primary",
    label: "Grades 1–5",
    match: (p: string) =>
      p === "/primary" || /^\/grade\/[1-5]$/.test(p),
  },
  {
    href: "/junior",
    label: "Grades 6–9",
    match: (p: string) =>
      p === "/junior" || /^\/grade\/[6-9]$/.test(p),
  },
  {
    href: "/o-level",
    label: "O-Level (10–11)",
    match: (p: string) =>
      p === "/o-level" || /^\/grade\/1[01]$/.test(p),
  },
  {
    href: "/timetable",
    label: "Timetable",
    match: (p: string) => p === "/timetable",
  },
];

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  const isTeacher = pathname.startsWith("/teacher");

  return (
    <header className="sticky top-0 z-40 h-20 bg-white/95 backdrop-blur border-b border-[#E5E7EB]">
      <div className="tne-container h-full flex items-center justify-between gap-4">
        {/* Brand Logo: TNE */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 shrink-0 group"
        >
          <span className="w-[56px] h-[44px] rounded-[10px] bg-[#B91C1C] group-hover:bg-[#991B1B] transition-colors flex items-center justify-center text-white text-[18px] font-black tracking-[0.5px]">
            TNE
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[17px] font-extrabold text-[#111827] tracking-tight">
              TN English Academy
            </span>
            <span className="text-[11px] font-semibold text-[#4B5563]">
              Grades 1 – 11 · Easy Student Hub
            </span>
          </span>
        </Link>

        {/* Desktop Navigation Pills */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 h-9 rounded-full inline-flex items-center text-[14px] transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#FEF2F2] text-[#B91C1C] font-bold"
                    : "text-[#111827] font-semibold hover:bg-[#F9FAFB] hover:text-[#B91C1C]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/teacher"
            className={`ml-2 px-4 h-9 rounded-full inline-flex items-center gap-1.5 text-[13px] font-bold border transition-colors whitespace-nowrap ${
              isTeacher
                ? "bg-[#B91C1C] border-[#B91C1C] text-white"
                : "bg-white border-[#E5E7EB] text-[#4B5563] hover:border-[#FECACA] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
            }`}
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            Teacher
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E5E7EB] text-[#111827] hover:bg-[#F9FAFB]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5E7EB] shadow-lg">
          <div className="tne-container py-4 space-y-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-2.5 rounded-xl text-[14px] transition-colors ${
                      active
                        ? "bg-[#FEF2F2] text-[#B91C1C] font-bold"
                        : "text-[#111827] font-semibold hover:bg-[#F9FAFB]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/teacher"
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-[14px] inline-flex items-center gap-2 transition-colors ${
                  isTeacher
                    ? "bg-[#B91C1C] text-white font-bold"
                    : "text-[#B91C1C] font-bold bg-[#FEF2F2]"
                }`}
              >
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                Teacher Portal
              </Link>
            </nav>

            <div className="pt-3 border-t border-[#E5E7EB]">
              <p className="text-[11px] font-extrabold tracking-wide text-[#B91C1C] mb-2">
                QUICK JUMP · GRADES 1–11
              </p>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 11 }, (_, idx) => idx + 1).map((num) => {
                  const isOlevel = num >= 10;
                  return (
                    <Link
                      key={num}
                      href={`/grade/${num}`}
                      onClick={() => setMobileOpen(false)}
                      className={`h-9 rounded-full flex items-center justify-center text-[13px] font-bold border transition-colors ${
                        isOlevel
                          ? "bg-[#B91C1C] border-[#B91C1C] text-white"
                          : "bg-white border-[#E5E7EB] text-[#111827] hover:border-[#FECACA] hover:text-[#B91C1C]"
                      }`}
                    >
                      G{num}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
