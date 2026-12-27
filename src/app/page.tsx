import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  GraduationCap,
  Lock,
  MessageCircle,
} from "lucide-react";
import CreativeBackdrop from "@/components/CreativeBackdrop";
import MotionReveal from "@/components/MotionReveal";
import { getCurrentSession } from "@/lib/auth";
import { createSeedData } from "@/lib/seed-data";
import {
  buildWhatsAppUrl,
  readPublicAcademyData,
  stripPrivateFields,
} from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [data, session] = await Promise.all([
    readPublicAcademyData().catch((err) => {
      console.error("HomePage falling back to seed data:", err);
      return stripPrivateFields(createSeedData());
    }),
    getCurrentSession(),
  ]);

  const whatsappUrl = buildWhatsAppUrl(
    data.contact,
    "Hello TNE! I need help finding my English class resources."
  );
  const isExternalWa = whatsappUrl.startsWith("https://");

  return (
    <div className="bg-white">
      {/* 1. Full-Bleed Handmade Crimson Collage Hero */}
      <section className="tne-crimson-canvas relative overflow-hidden py-24 sm:py-32 lg:py-36">
        <CreativeBackdrop variant="hero" />

        <div className="tne-container relative z-10 text-center">
          <MotionReveal variant="up">
            <div className="flex flex-col items-center">
              {/* Hand-sketched white open study book with bookmark ribbon */}
              <svg
                aria-hidden="true"
                className="w-11 h-9 mb-4 opacity-95 tne-float"
                viewBox="0 0 48 38"
                fill="none"
              >
                <path
                  d="M24 9 C19 6 11 5.5 4 8 L4 29 C11 26.5 19 27 24 30 C29 27 37 26.5 44 29 L44 8 C37 5.5 29 6 24 9 Z"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <path d="M24 9 L24 30" stroke="#FFFFFF" strokeWidth="1.9" />
                <path
                  d="M10 14 H19 M10 19 H18 M10 24 H16 M29 14 H38 M29 19 H37 M29 24 H35"
                  stroke="#FFFFFF"
                  strokeOpacity="0.8"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M21 30 L21 36 L24 33.8 L27 36 L27 30"
                  stroke="#FFFFFF"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>

              <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.24em] text-white/85">
                TN English Academy · Grades 1 to 11
              </p>

              <h1 className="mt-4 font-display text-[40px] sm:text-[54px] lg:text-[62px] font-extrabold leading-[1.08] tracking-tight text-white max-w-3xl mx-auto">
                TN English Academy
              </h1>

              {/* Subtle handwritten brush underline */}
              <svg
                aria-hidden="true"
                className="w-56 sm:w-72 h-4 mt-2 text-white/75"
                viewBox="0 0 280 18"
                fill="none"
              >
                <path
                  d="M6 12 C68 4 188 3 274 10"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>

              <p className="mt-5 font-editorial text-[17px] sm:text-[19px] text-white/92 leading-relaxed max-w-xl mx-auto">
                A dedicated learning studio for Grades 1–11 students — weekly notes,
                printable worksheets, and instant self-check quizzes.
              </p>

              {/* Centered 0px Square Button Pair */}
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                {session ? (
                  <>
                    <Link
                      href={
                        session.role === "teacher"
                          ? "/teacher"
                          : `/grade/${session.gradeId || 1}`
                      }
                      className="tne-btn-white tne-btn-lg"
                    >
                      {session.role === "teacher" ? (
                        <>
                          <GraduationCap className="w-4 h-4" aria-hidden="true" />
                          Teacher Dashboard
                        </>
                      ) : (
                        <>
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                          Open Grade {session.gradeId || 1}
                        </>
                      )}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link href="/timetable" className="tne-btn-outline-white tne-btn-lg">
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      Class Timetable
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="tne-btn-white tne-btn-lg">
                      Student / Teacher Login
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link href="/signup" className="tne-btn-outline-white tne-btn-lg">
                      Join Free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 2. Editorial Classroom Feature Spread (Pure White) */}
      <section className="tne-container py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <MotionReveal variant="left" className="lg:col-span-5">
            <p className="tne-eyebrow">Inside the Academy</p>
            <h2 className="mt-2.5 font-display text-[30px] sm:text-[36px] font-extrabold text-[#1C1917] leading-[1.16] tracking-tight">
              Structured English from First Phonics to O-Level Distinctions
            </h2>
            <p className="mt-4 font-editorial text-[16px] text-[#57534E] leading-relaxed">
              Every grade has a quiet, distraction-free study desk with organized PDF notes,
              homework checklists, and self-marked practice papers curated by your teacher.
            </p>

            {/* Academic Index Strip */}
            <div className="mt-8 pt-6 border-t border-[#E6DFDB] grid grid-cols-3 divide-x divide-[#E6DFDB]">
              <div className="pr-4">
                <p className="font-display text-[26px] font-extrabold text-[#C41E2A] leading-none">
                  11
                </p>
                <p className="mt-1.5 font-editorial italic text-[13px] text-[#57534E]">
                  Grades
                </p>
              </div>
              <div className="px-4">
                <p className="font-display text-[26px] font-extrabold text-[#C41E2A] leading-none">
                  55+
                </p>
                <p className="mt-1.5 font-editorial italic text-[13px] text-[#57534E]">
                  Quiz Questions
                </p>
              </div>
              <div className="pl-4">
                <p className="font-display text-[26px] font-extrabold text-[#C41E2A] leading-none">
                  3
                </p>
                <p className="mt-1.5 font-editorial italic text-[13px] text-[#57534E]">
                  Divisions
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href={session ? "/timetable" : "/signup"}
                className="tne-btn-primary"
              >
                {session ? "View Weekly Timetable" : "Create Free Account"}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal variant="right" delay={80} className="lg:col-span-7">
            <div className="relative p-3 sm:p-4">
              {/* Subtle offset handmade gallery frame */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-[#FDF4F4] border border-[#C41E2A]/45"
              />
              <div className="relative bg-white border border-[#E6DFDB] p-3 sm:p-4 shadow-[0_20px_48px_-24px_rgba(28,25,23,0.18)]">
                <img
                  src="/images/tne-home-hero.jpg"
                  alt="TNE Academy English Academy For Grades 1–11"
                  className="w-full h-auto object-contain bg-white"
                />
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 3. One-Tap Grade Directory (Warm Paper Strip) */}
      <section
        id="quick-grade-bar"
        className="bg-[#FBF8F6] border-y border-[#E6DFDB] py-14 scroll-mt-20"
      >
        <div className="tne-container">
          <MotionReveal variant="fade">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <p className="tne-eyebrow">Quick Access</p>
                <h2 className="mt-1 font-display text-[24px] sm:text-[28px] font-extrabold text-[#1C1917] tracking-tight">
                  Select Your Grade
                </h2>
              </div>
              {!session && (
                <p className="font-editorial italic text-[13.5px] text-[#57534E] inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#C41E2A]" aria-hidden="true" />
                  Sign in required to open class pages
                </p>
              )}
            </div>
          </MotionReveal>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2.5">
            {data.grades.map((grade, idx) => {
              const isOlevel = grade.id >= 10;
              return (
                <MotionReveal key={grade.id} variant="up" delay={idx * 20}>
                  <Link
                    href={`/grade/${grade.id}`}
                    className={`w-full ${
                      isOlevel ? "tne-grade-btn-olevel" : "tne-grade-btn"
                    }`}
                  >
                    <span className="font-display text-[19px] font-extrabold leading-none">
                      {grade.paddedId}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.1em] ${
                        isOlevel ? "text-white/90" : "text-[#57534E]"
                      }`}
                    >
                      Grade {grade.id}
                    </span>
                  </Link>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Academic Divisions ("Explore Our Programs" 3-Column Editorial Gallery) */}
      <section className="tne-container py-20 sm:py-24">
        <MotionReveal variant="up" className="text-center max-w-2xl mx-auto">
          <p className="tne-eyebrow">Curriculum</p>
          <h2 className="mt-2 font-display text-[32px] sm:text-[40px] font-extrabold text-[#1C1917] tracking-tight">
            Explore Our Programs
          </h2>
          <div className="w-14 h-[2px] bg-[#C41E2A] mx-auto mt-4" />
          <p className="mt-4 font-editorial text-[16px] text-[#57534E] leading-relaxed">
            Whether you are building phonics in Primary or preparing past papers for O-Level,
            every lesson is neatly arranged by division.
          </p>
        </MotionReveal>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {/* Card 1: Primary Section */}
          <MotionReveal variant="up" delay={0} className="flex">
            <article className="tne-card tne-card-hover flex flex-col justify-between w-full">
              <div>
                <div className="h-[3px] bg-[#C41E2A]" />
                <div className="p-8">
                  <p className="font-editorial italic text-[14px] text-[#C41E2A]">
                    I · {SECTION_METAS.primary.badge}
                  </p>
                  <h3 className="mt-2 font-display text-[23px] font-extrabold text-[#1C1917] tracking-tight">
                    Primary Section
                  </h3>
                  <p className="mt-3 font-editorial text-[14.5px] text-[#57534E] leading-relaxed">
                    {SECTION_METAS.primary.homeSummaryLine1}{" "}
                    {SECTION_METAS.primary.homeSummaryLine2}
                  </p>

                  <ul className="mt-6 border-t border-[#E6DFDB] divide-y divide-[#EFEAE6]">
                    {[
                      { g: "G1", topic: "Phonics & ABCs" },
                      { g: "G3", topic: "Basic Grammar" },
                      { g: "G5", topic: "Scholarship Prep" },
                    ].map((row) => (
                      <li
                        key={row.g}
                        className="py-3 flex items-center justify-between gap-3 text-[13.5px]"
                      >
                        <span className="font-semibold text-[#1C1917] flex items-center gap-2.5">
                          <span className="w-7 h-6 bg-[#FDF4F4] border border-[#EBC8CB] text-[#C41E2A] text-[10px] font-bold flex items-center justify-center shrink-0">
                            {row.g}
                          </span>
                          {row.topic}
                        </span>
                        <FileText className="w-3.5 h-3.5 text-[#C41E2A] shrink-0" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-8 pb-8 pt-2">
                <Link href={SECTION_METAS.primary.href} className="tne-btn-secondary w-full">
                  {SECTION_METAS.primary.homeCtaLabel}
                </Link>
              </div>
            </article>
          </MotionReveal>

          {/* Card 2: Junior Secondary */}
          <MotionReveal variant="up" delay={75} className="flex">
            <article className="tne-card tne-card-hover flex flex-col justify-between w-full">
              <div>
                <div className="h-[3px] bg-[#C41E2A]" />
                <div className="p-8">
                  <p className="font-editorial italic text-[14px] text-[#C41E2A]">
                    II · {SECTION_METAS.junior.badge}
                  </p>
                  <h3 className="mt-2 font-display text-[23px] font-extrabold text-[#1C1917] tracking-tight">
                    Junior Secondary
                  </h3>
                  <p className="mt-3 font-editorial text-[14.5px] text-[#57534E] leading-relaxed">
                    {SECTION_METAS.junior.homeSummaryLine1}{" "}
                    {SECTION_METAS.junior.homeSummaryLine2}
                  </p>

                  <ul className="mt-6 border-t border-[#E6DFDB] divide-y divide-[#EFEAE6]">
                    {[
                      { g: "G6", topic: "Tenses & Articles" },
                      { g: "G7", topic: "Active & Passive" },
                      { g: "G8", topic: "Essay Writing" },
                      { g: "G9", topic: "Term Test Prep" },
                    ].map((row) => (
                      <li
                        key={row.g}
                        className="py-3 flex items-center justify-between gap-3 text-[13.5px]"
                      >
                        <span className="font-semibold text-[#1C1917] flex items-center gap-2.5">
                          <span className="w-7 h-6 bg-[#FDF4F4] border border-[#EBC8CB] text-[#C41E2A] text-[10px] font-bold flex items-center justify-center shrink-0">
                            {row.g}
                          </span>
                          {row.topic}
                        </span>
                        <FileText className="w-3.5 h-3.5 text-[#C41E2A] shrink-0" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-8 pb-8 pt-2">
                <Link href={SECTION_METAS.junior.href} className="tne-btn-secondary w-full">
                  {SECTION_METAS.junior.homeCtaLabel}
                </Link>
              </div>
            </article>
          </MotionReveal>

          {/* Card 3: O-Level Section (Distinguished Crimson Header) */}
          <MotionReveal variant="up" delay={140} className="flex">
            <article className="tne-card tne-card-hover flex flex-col justify-between w-full border-[#C41E2A]/45">
              <div>
                <div className="tne-crimson-canvas p-8 text-white">
                  <p className="font-editorial italic text-[14px] text-white/90">
                    III · {SECTION_METAS.olevel.badge}
                  </p>
                  <h3 className="mt-2 font-display text-[24px] font-extrabold tracking-tight">
                    O-Level Section
                  </h3>
                  <p className="mt-2.5 font-editorial text-[14.5px] text-white/90 leading-relaxed">
                    {SECTION_METAS.olevel.homeSummaryLine1}{" "}
                    {SECTION_METAS.olevel.homeSummaryLine2}
                  </p>
                </div>

                <div className="px-8 py-6">
                  <ul className="divide-y divide-[#EFEAE6]">
                    {[
                      { tag: "G10", title: "Core Syllabus" },
                      { tag: "G11", title: "Past Papers" },
                      { tag: "EX", title: "Marking Schemes" },
                    ].map((row) => (
                      <li
                        key={row.title}
                        className="py-3 flex items-center justify-between gap-3 text-[13.5px]"
                      >
                        <span className="font-semibold text-[#1C1917] flex items-center gap-2.5">
                          <span className="w-8 h-6 bg-[#C41E2A] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {row.tag}
                          </span>
                          {row.title}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C41E2A] shrink-0" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-8 pb-8 pt-1">
                <Link href={SECTION_METAS.olevel.href} className="tne-btn-primary w-full">
                  {SECTION_METAS.olevel.homeCtaLabel}
                </Link>
              </div>
            </article>
          </MotionReveal>
        </div>
      </section>

      {/* 5. TNE Notice Board & How Students Study (Warm Paper Band) */}
      <section className="bg-[#FBF8F6] border-t border-[#E6DFDB] py-20">
        <div className="tne-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <MotionReveal variant="left" className="lg:col-span-7 flex">
            <div className="tne-card flex flex-col w-full">
              <div className="bg-[#C41E2A] px-7 py-5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-editorial italic text-[12.5px] text-white/85">
                    Announcements
                  </p>
                  <h2 className="font-display text-[19px] font-extrabold text-white tracking-tight">
                    TNE Notice Board
                  </h2>
                </div>
                <span className="tne-pulse-soft px-3 py-1 bg-white text-[#C41E2A] text-[10px] font-bold uppercase tracking-[0.16em]">
                  Latest
                </span>
              </div>

              <div className="p-7 flex-1 flex flex-col justify-between gap-6">
                <div className="divide-y divide-[#EFEAE6]">
                  {data.notices.slice(0, 3).map((notice) => (
                    <div
                      key={notice.id}
                      className="py-4 first:pt-0 last:pb-0 flex items-start gap-4"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 w-[3px] h-11 bg-[#C41E2A] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-[15px] font-bold text-[#1C1917] leading-snug">
                          {notice.title}
                        </p>
                        <p className="mt-1 font-editorial text-[14px] text-[#57534E] leading-relaxed">
                          {notice.description}
                        </p>
                      </div>
                    </div>
                  ))}
                  {data.notices.length === 0 && (
                    <p className="py-6 font-editorial italic text-[14.5px] text-[#57534E]">
                      No new announcements posted right now.
                    </p>
                  )}
                </div>

                <a
                  href={whatsappUrl}
                  target={isExternalWa ? "_blank" : undefined}
                  rel={isExternalWa ? "noopener noreferrer" : undefined}
                  className="tne-btn-secondary w-full"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Need help? Message Teacher on WhatsApp
                </a>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal variant="right" delay={80} className="lg:col-span-5 flex">
            <div className="tne-card flex flex-col w-full overflow-hidden">
              <div className="relative h-48 overflow-hidden border-b border-[#E6DFDB]">
                <img
                  src="/images/tne-learning-outdoor.jpg"
                  alt="Teacher helping a student outdoors with LEARN GROW IMAGINE STORY"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              </div>

              <div className="p-7 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <p className="tne-eyebrow">Student Guide</p>
                  <h2 className="mt-1 font-display text-[22px] font-extrabold text-[#1C1917] tracking-tight">
                    3 Simple Steps
                  </h2>
                </div>

                <div className="divide-y divide-[#EFEAE6]">
                  {[
                    { num: "01", title: "Sign In or Join Free", sub: "Student or Teacher account" },
                    { num: "02", title: "Download Notes & PDFs", sub: "Organized by grade & folder" },
                    { num: "03", title: "Take Weekly Quiz", sub: "Instant score & explanations" },
                  ].map((step) => (
                    <div key={step.num} className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-4">
                      <span className="w-9 h-9 bg-[#C41E2A] text-white text-[12px] font-bold tracking-[0.08em] flex items-center justify-center shrink-0">
                        {step.num}
                      </span>
                      <div>
                        <p className="font-display text-[14px] font-bold text-[#1C1917]">
                          {step.title}
                        </p>
                        <p className="font-editorial italic text-[13px] text-[#57534E]">
                          {step.sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
