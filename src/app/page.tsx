import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Lock,
  MessageCircle,
  Sparkles,
  UserPlus,
} from "lucide-react";
import CreativeBackdrop from "@/components/CreativeBackdrop";
import MotionReveal from "@/components/MotionReveal";
import { getCurrentSession } from "@/lib/auth";
import { buildWhatsAppUrl, readPublicAcademyData } from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [data, session] = await Promise.all([
    readPublicAcademyData(),
    getCurrentSession(),
  ]);

  const whatsappUrl = buildWhatsAppUrl(
    data.contact,
    "Hello TNE! I need help finding my English class resources."
  );
  const isExternalWa = whatsappUrl.startsWith("https://");

  const primaryDotColor = (gradeId: number) => {
    if (gradeId <= 5) return "bg-amber-400";
    if (gradeId <= 9) return "bg-rose-400";
    return "bg-white";
  };

  return (
    <div>
      {/* Creative Hero Section with Classroom Banner Image */}
      <section className="relative overflow-hidden py-10 sm:py-14 lg:py-16">
        <CreativeBackdrop />

        <div className="tne-container relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <MotionReveal variant="up" className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 px-4 h-9 rounded-full bg-white border-2 border-[#FECACA] text-[#B91C1C] text-[12px] font-extrabold tracking-wide shadow-[0_3px_0_0_#FCA5A5]">
              <Sparkles className="w-4 h-4 tne-twinkle" aria-hidden="true" />
              TNE · GRADES 1 – 11 ACADEMY HUB
            </span>

            <h1 className="mt-6 text-[38px] sm:text-[48px] lg:text-[54px] font-black leading-[1.08] tracking-tight text-[#111827]">
              English Made Simple,
              <br />
              <span className="relative inline-block text-[#B91C1C]">
                Fun &amp; Easy to Find
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 14"
                  className="tne-underline-draw absolute -bottom-2 left-0 w-full h-3 text-[#FCA5A5]"
                  fill="none"
                >
                  <path
                    d="M3 10C75 2 145 12 225 6C260 3 295 5 317 9"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-6 text-[17px] text-[#4B5563] font-medium leading-relaxed max-w-[540px]">
              Welcome to <strong className="text-[#111827]">TN English Academy</strong>.
              Explore our hub right here, then sign in as a Student or Teacher to unlock
              weekly notes, PDF worksheets, homework checklists, and auto-graded quizzes.
            </p>

            {/* Creative Tactile 3D CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {session ? (
                <>
                  <Link
                    href={
                      session.role === "teacher"
                        ? "/teacher"
                        : `/grade/${session.gradeId || 1}`
                    }
                    className="tne-btn-primary tne-btn-lg"
                  >
                    {session.role === "teacher" ? (
                      <>
                        <GraduationCap className="w-5 h-5" aria-hidden="true" />
                        Open Teacher Dashboard
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-5 h-5" aria-hidden="true" />
                        Open My Grade ({session.gradeId || 1})
                      </>
                    )}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link href="/timetable" className="tne-btn-secondary tne-btn-lg">
                    <CalendarDays className="w-5 h-5 text-[#B91C1C]" aria-hidden="true" />
                    Class Timetable
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="tne-btn-primary tne-btn-lg">
                    <GraduationCap className="w-5 h-5" aria-hidden="true" />
                    Student / Teacher Login
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link href="/signup" className="tne-btn-secondary tne-btn-lg">
                    <UserPlus className="w-5 h-5 text-[#B91C1C]" aria-hidden="true" />
                    Join Free · Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Friendly Highlight Pills */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5 text-[12.5px] font-bold text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#EFE3E3] hover:-translate-y-0.5 transition-transform">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Grades 1–5 Primary
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#EFE3E3] hover:-translate-y-0.5 transition-transform">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                Grades 6–9 Junior
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#EFE3E3] hover:-translate-y-0.5 transition-transform">
                <span className="w-2 h-2 rounded-full bg-[#B91C1C]" />
                Grades 10–11 O-Level
              </span>
            </div>
          </MotionReveal>

          {/* Right Framed Classroom Banner Image (full uncropped aspect ratio) */}
          <MotionReveal variant="scale" delay={120} className="lg:col-span-6">
            <div className="relative rounded-[28px] bg-white p-2.5 border-4 border-white shadow-[0_24px_48px_-14px_rgba(185,28,28,0.28)] ring-2 ring-[#FECACA]/70 transition-transform duration-500 hover:scale-[1.015] hover:-rotate-[0.4deg]">
              <img
                src="/images/tne-home-hero.jpg"
                alt="TNE Academy English Academy For Grades 1–11"
                className="w-full h-auto rounded-[20px] object-contain bg-white"
              />
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Creative One-Tap Grade Jump Bar */}
      <section
        id="quick-grade-bar"
        className="bg-white/85 backdrop-blur border-y-2 border-[#F1E5E5] py-7 scroll-mt-24"
      >
        <div className="tne-container">
          <MotionReveal variant="fade">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <p className="text-[13px] font-black text-[#B91C1C] tracking-wide inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                ONE-TAP JUMP · PICK YOUR GRADE
              </p>
              {!session && (
                <p className="text-[12px] font-bold text-[#6B7280] inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#B91C1C]" aria-hidden="true" />
                  Sign in free to unlock any grade&apos;s notes, PDFs &amp; quizzes
                </p>
              )}
            </div>
          </MotionReveal>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-3">
            {data.grades.map((grade, idx) => {
              const isOlevel = grade.id >= 10;
              return (
                <MotionReveal key={grade.id} variant="up" delay={idx * 35}>
                  <Link
                    href={`/grade/${grade.id}`}
                    className={`w-full ${isOlevel ? "tne-grade-btn-olevel" : "tne-grade-btn"}`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${primaryDotColor(grade.id)}`}
                      aria-hidden="true"
                    />
                    <span className="text-[13.5px] leading-tight">Grade {grade.id}</span>
                  </Link>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Notice Board + Outdoor Learning Story Section */}
      <section className="tne-container pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: TNE Notice Board */}
          <MotionReveal variant="left" className="lg:col-span-5 flex">
            <div className="tne-card flex flex-col w-full">
              <div className="h-[68px] bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-7 flex items-center justify-between gap-3">
                <h2 className="text-[17px] font-black text-white">TNE Notice Board</h2>
                <span className="tne-pulse-soft px-4 h-[28px] rounded-full bg-white text-[#B91C1C] text-[11px] font-black inline-flex items-center shadow-sm">
                  NEW
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  {data.notices.slice(0, 3).map((notice) => (
                    <div
                      key={notice.id}
                      className="rounded-2xl bg-[#FFF8F8] border border-[#F5E0E0] px-4 py-3.5 flex items-start gap-3.5 hover:translate-x-1 transition-transform"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-2.5 h-[34px] rounded-full bg-gradient-to-b from-[#DC2626] to-[#991B1B] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[15px] font-extrabold text-[#111827] leading-snug">
                          {notice.title}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-[#4B5563] leading-relaxed">
                          {notice.description}
                        </p>
                      </div>
                    </div>
                  ))}

                  {data.notices.length === 0 && (
                    <div className="rounded-2xl bg-[#F9FAFB] px-4 py-5 text-[13px] text-[#6B7280]">
                      No new announcements right now. Check back before your next class!
                    </div>
                  )}
                </div>

                <a
                  href={whatsappUrl}
                  target={isExternalWa ? "_blank" : undefined}
                  rel={isExternalWa ? "noopener noreferrer" : undefined}
                  className="tne-btn-soft w-full text-[13.5px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Need help? Message Teacher on WhatsApp
                </a>
              </div>
            </div>
          </MotionReveal>

          {/* Right: Creative Outdoor Learning Visual Card */}
          <MotionReveal variant="right" delay={100} className="lg:col-span-7 flex">
            <div className="tne-card group relative flex flex-col justify-between w-full">
              <div className="relative flex-1 min-h-[300px] sm:min-h-[340px] overflow-hidden">
                <img
                  src="/images/tne-learning-outdoor.jpg"
                  alt="Teacher helping a young student outdoors with LEARN GROW IMAGINE STORY"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/80 via-[#111827]/15 to-transparent" />

                <span className="absolute top-5 left-5 inline-flex items-center gap-1.5 px-4 h-8 rounded-full bg-white/95 border-2 border-[#FECACA] text-[#B91C1C] text-[11.5px] font-black shadow-sm">
                  LEARN · GROW · IMAGINE · STORY
                </span>

                <div className="absolute inset-x-6 bottom-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-md text-white">
                    <h2 className="text-[24px] sm:text-[26px] font-black leading-tight">
                      Friendly Lessons Built for Every Learner
                    </h2>
                    <p className="mt-1.5 text-[13.5px] text-white/90 leading-relaxed">
                      From Grade 1 phonics to O-Level exam essays — every worksheet and quiz is
                      one tap away after login.
                    </p>
                  </div>

                  {session ? (
                    <Link href="/timetable" className="tne-btn-white shrink-0 text-[14px]">
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      View Timetable
                    </Link>
                  ) : (
                    <Link href="/signup" className="tne-btn-white shrink-0 text-[14px]">
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      Join Free Today
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Explore by Section */}
      <section className="tne-container pt-16">
        <MotionReveal variant="up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-[28px] font-black text-[#111827]">Explore by Section</h2>
              <p className="mt-1 text-[15px] text-[#4B5563]">
                Everything organized clearly so students find lessons in seconds.
              </p>
            </div>
            {!session && (
              <Link
                href="/login"
                className="text-[13px] font-extrabold text-[#B91C1C] hover:underline inline-flex items-center gap-1"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Login required to open sections →
              </Link>
            )}
          </div>
        </MotionReveal>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Primary Card */}
          <MotionReveal variant="up" delay={0} className="flex">
            <div className="tne-card tne-card-hover flex flex-col justify-between min-h-[275px] w-full">
              <div>
                <div className="h-2.5 bg-gradient-to-r from-amber-400 to-[#DC2626]" />
                <div className="p-7">
                  <span className="inline-flex items-center gap-1.5 px-4 h-[30px] rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-extrabold border border-[#FECACA]">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    {SECTION_METAS.primary.badge}
                  </span>
                  <h3 className="mt-5 text-[24px] font-black text-[#111827]">
                    Primary Section
                  </h3>
                  <p className="mt-2.5 text-[14px] text-[#4B5563] leading-relaxed">
                    {SECTION_METAS.primary.homeSummaryLine1}
                    <br />
                    {SECTION_METAS.primary.homeSummaryLine2}
                  </p>
                </div>
              </div>
              <div className="px-7 pb-7">
                <Link href={SECTION_METAS.primary.href} className="tne-btn-primary text-[14px]">
                  {SECTION_METAS.primary.homeCtaLabel}
                </Link>
              </div>
            </div>
          </MotionReveal>

          {/* Junior Card */}
          <MotionReveal variant="up" delay={90} className="flex">
            <div className="tne-card tne-card-hover flex flex-col justify-between min-h-[275px] w-full">
              <div>
                <div className="h-2.5 bg-gradient-to-r from-rose-400 to-[#B91C1C]" />
                <div className="p-7">
                  <span className="inline-flex items-center gap-1.5 px-4 h-[30px] rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-extrabold border border-[#FECACA]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    {SECTION_METAS.junior.badge}
                  </span>
                  <h3 className="mt-5 text-[24px] font-black text-[#111827]">
                    Junior Secondary
                  </h3>
                  <p className="mt-2.5 text-[14px] text-[#4B5563] leading-relaxed">
                    {SECTION_METAS.junior.homeSummaryLine1}
                    <br />
                    {SECTION_METAS.junior.homeSummaryLine2}
                  </p>
                </div>
              </div>
              <div className="px-7 pb-7">
                <Link href={SECTION_METAS.junior.href} className="tne-btn-primary text-[14px]">
                  {SECTION_METAS.junior.homeCtaLabel}
                </Link>
              </div>
            </div>
          </MotionReveal>

          {/* O-Level Highlight Card */}
          <MotionReveal variant="up" delay={180} className="flex">
            <div className="rounded-[22px] bg-gradient-to-br from-[#DC2626] via-[#B91C1C] to-[#991B1B] border-2 border-[#991B1B] shadow-[0_18px_36px_-14px_rgba(185,28,28,0.45)] overflow-hidden flex flex-col justify-between min-h-[275px] w-full transition-transform duration-200 hover:-translate-y-1.5">
              <div className="p-7 pt-9">
                <span className="inline-flex items-center gap-1.5 px-4 h-[30px] rounded-full bg-white text-[#B91C1C] text-[12px] font-black shadow-sm">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  {SECTION_METAS.olevel.badge}
                </span>
                <h3 className="mt-5 text-[24px] font-black text-white">
                  O-Level Section
                </h3>
                <p className="mt-2.5 text-[14px] text-[#FEE2E2] leading-relaxed">
                  {SECTION_METAS.olevel.homeSummaryLine1}
                  <br />
                  {SECTION_METAS.olevel.homeSummaryLine2}
                </p>
              </div>
              <div className="px-7 pb-7">
                <Link href={SECTION_METAS.olevel.href} className="tne-btn-white text-[14px]">
                  {SECTION_METAS.olevel.homeCtaLabel}
                </Link>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 3 Easy Steps Strip */}
      <section className="tne-container mt-14">
        <MotionReveal variant="up">
          <div className="tne-card grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#F1E5E5] bg-white/95">
            {[
              { num: "1", title: "Sign In or Join Free", sub: "Student or Teacher account" },
              { num: "2", title: "Download Notes & PDFs", sub: "Organized by grade & folder" },
              { num: "3", title: "Take Weekly Quiz", sub: "Instant score & explanations" },
            ].map((step) => (
              <div
                key={step.num}
                className="p-6 flex items-center justify-center gap-4 hover:bg-[#FFF8F8]/70 transition-colors"
              >
                <span className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#DC2626] to-[#B91C1C] border-2 border-[#991B1B] shadow-[0_4px_0_0_#7F1D1D] text-white text-[18px] font-black flex items-center justify-center shrink-0">
                  {step.num}
                </span>
                <div>
                  <p className="text-[15px] font-black text-[#111827]">{step.title}</p>
                  <p className="text-[12px] font-semibold text-[#6B7280]">{step.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </MotionReveal>
      </section>
    </div>
  );
}
