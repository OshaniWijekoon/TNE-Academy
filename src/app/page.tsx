import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Lock,
  MessageCircle,
  UserPlus,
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
      {/* 1. Centered Editorial Hero Section (Matches Reference Layout) */}
      <section className="tne-hero-slant relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-24">
        <CreativeBackdrop />

        <div className="tne-container relative text-center">
          <MotionReveal variant="up">
            <h1 className="text-[36px] sm:text-[52px] lg:text-[62px] font-black leading-[1.08] tracking-tight text-[#111827] max-w-4xl mx-auto">
              Empower Your English
              <br />
              with{" "}
              <span className="tne-badge-pop inline-flex items-center px-3.5 sm:px-5 py-0.5 rounded-2xl bg-[#DC2626] text-white border-[3px] border-[#111827] shadow-[4px_4px_0_0_#111827] align-baseline">
                #Grades 1–11
              </span>
              <br />
              Student Learning Hub
            </h1>

            <p className="mt-6 text-[16px] sm:text-[18px] text-[#374151] font-medium leading-relaxed max-w-xl mx-auto">
              Everything Grades 1–11 students and teachers need in one simple place:
              weekly PDF notes, homework checklists, and auto-graded quizzes.
            </p>

            {/* Centered 2-Button CTA Pair: Solid Black Primary + Crisp White Outlined */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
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
                    <CalendarDays className="w-5 h-5" aria-hidden="true" />
                    Class Timetable
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="tne-btn-primary tne-btn-lg">
                    Student / Teacher Login
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link href="/signup" className="tne-btn-secondary tne-btn-lg">
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    Join Free · Sign Up
                  </Link>
                </>
              )}
            </div>
          </MotionReveal>

          {/* Centered Wide Browser Window Showcase Frame */}
          <MotionReveal variant="scale" delay={120} className="mt-12 max-w-[920px] mx-auto">
            <div className="rounded-[22px] border-[2.5px] border-[#111827] bg-white shadow-[8px_8px_0_0_#111827] overflow-hidden transition-transform duration-300 hover:-translate-y-1">
              {/* App Window Top Bar */}
              <div className="h-11 bg-[#F7F7F7] border-b-2 border-[#111827] px-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="w-3 h-3 rounded-full bg-[#DC2626] border border-[#111827]" />
                  <span className="w-3 h-3 rounded-full bg-[#FFFFFF] border border-[#111827]" />
                  <span className="w-3 h-3 rounded-full bg-[#111827]" />
                </div>
                <span className="px-3.5 py-1 rounded-lg bg-white border-[1.5px] border-[#111827] text-[11.5px] font-extrabold text-[#111827] truncate">
                  TNE Academy · Grades 1–11 Student Hub
                </span>
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-black tracking-wide">
                  LIVE
                </span>
              </div>

              {/* Full Uncropped Classroom Banner Image */}
              <div className="p-2.5 sm:p-4 bg-white">
                <img
                  src="/images/tne-home-hero.jpg"
                  alt="TNE Academy English Academy For Grades 1–11"
                  className="w-full h-auto rounded-[14px] border border-[#111827]/15 object-contain bg-white"
                />
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 2. Alternating 2-Column Workspace Showcase (Matches Reference Block) */}
      <section className="tne-container py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <MotionReveal variant="left" className="lg:col-span-5">
            <span className="tne-hashtag bg-[#FEF2F2] text-[#B91C1C] text-[12px]">
              #StudentHub
            </span>
            <h2 className="mt-5 text-[30px] sm:text-[38px] font-black text-[#111827] leading-[1.12] tracking-tight">
              Organize every grade&apos;s lessons in one place
            </h2>
            <p className="mt-4 text-[15.5px] text-[#374151] leading-relaxed">
              Clear folders for weekly notes, grammar tutes, and past papers — plus instant
              self-check quizzes built for Grade 1 beginners right up to O-Level exam prep.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {session ? (
                <Link href="/timetable" className="tne-btn-secondary">
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                  View Timetable
                </Link>
              ) : (
                <Link href="/signup" className="tne-btn-secondary">
                  How TNE Works · Join Free
                </Link>
              )}
            </div>
          </MotionReveal>

          <MotionReveal variant="right" delay={90} className="lg:col-span-7">
            <div className="rounded-[26px] bg-[#DC2626] border-2 border-[#111827] shadow-[7px_7px_0_0_#111827] p-4 sm:p-6">
              <div className="rounded-[18px] bg-white border-2 border-[#111827] overflow-hidden shadow-[4px_4px_0_0_#111827] group">
                <div className="h-9 bg-[#111827] px-4 flex items-center justify-between text-white text-[11px] font-extrabold">
                  <span>TNE · Learn &amp; Grow</span>
                  <span className="px-2 py-0.5 rounded bg-[#DC2626] text-[10px] font-black">
                    G1 – G11
                  </span>
                </div>
                <img
                  src="/images/tne-learning-outdoor.jpg"
                  alt="Teacher helping a student outdoors with LEARN GROW IMAGINE STORY"
                  className="w-full h-[260px] sm:h-[320px] object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 3. Clean Monochrome One-Tap Grade Jump Strip */}
      <section
        id="quick-grade-bar"
        className="border-y-2 border-[#111827]/12 bg-[#FAFAFA] py-8 scroll-mt-20"
      >
        <div className="tne-container">
          <MotionReveal variant="fade">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="tne-hashtag bg-white text-[#111827] text-[11px]">
                  #QuickJump
                </span>
                <p className="text-[13px] font-black text-[#111827]">
                  Tap your grade to jump straight in
                </p>
              </div>
              {!session && (
                <p className="text-[12px] font-bold text-[#6B7280] inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                  Sign in required to open class pages
                </p>
              )}
            </div>
          </MotionReveal>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2.5">
            {data.grades.map((grade, idx) => {
              const isOlevel = grade.id >= 10;
              return (
                <MotionReveal key={grade.id} variant="up" delay={idx * 25}>
                  <Link
                    href={`/grade/${grade.id}`}
                    className={`w-full text-[13px] ${
                      isOlevel ? "tne-grade-btn-olevel" : "tne-grade-btn"
                    }`}
                  >
                    Grade {grade.id}
                  </Link>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Centered "Explore our sections" + Stacked Wide Horizontal Feature Cards */}
      <section className="tne-container pt-20 pb-10">
        <MotionReveal variant="up" className="text-center max-w-2xl mx-auto">
          <span className="tne-hashtag bg-[#FEF2F2] text-[#B91C1C] text-[12px]">
            #Sections
          </span>
          <h2 className="mt-4 text-[32px] sm:text-[42px] font-black text-[#111827] tracking-tight">
            Explore our sections
          </h2>
          <p className="mt-3 text-[15.5px] text-[#374151] leading-relaxed">
            Whether you are building ABCs in Primary or revising past papers for O-Level,
            every lesson is neatly grouped for quick access.
          </p>
        </MotionReveal>

        <div className="mt-12 space-y-8">
          {/* Card 1: Primary Section (Soft Red Tint) */}
          <MotionReveal variant="up" delay={0}>
            <div className="rounded-[24px] bg-[#FEF2F2] border-2 border-[#111827] shadow-[6px_6px_0_0_#111827] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <span className="w-11 h-11 rounded-xl bg-white border-2 border-[#111827] shadow-[2px_2px_0_0_#111827] flex items-center justify-center text-[#DC2626] mb-5">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-black text-[#DC2626] uppercase tracking-wider">
                  {SECTION_METAS.primary.badge}
                </p>
                <h3 className="mt-1.5 text-[26px] font-black text-[#111827]">
                  Primary Section
                </h3>
                <p className="mt-2.5 text-[14.5px] text-[#374151] leading-relaxed">
                  {SECTION_METAS.primary.homeSummaryLine1}{" "}
                  {SECTION_METAS.primary.homeSummaryLine2}
                </p>
                <div className="mt-6">
                  <Link href={SECTION_METAS.primary.href} className="tne-btn-secondary tne-btn-sm">
                    {SECTION_METAS.primary.homeCtaLabel}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  { g: "G1", topic: "Phonics & ABCs", sub: "Weekly Worksheet" },
                  { g: "G3", topic: "Basic Grammar", sub: "Interactive Quiz" },
                  { g: "G5", topic: "Scholarship Prep", sub: "Revision Notes" },
                ].map((card) => (
                  <div
                    key={card.g}
                    className="rounded-2xl bg-white border-2 border-[#111827] shadow-[4px_4px_0_0_#111827] p-4 hover:-translate-y-1 hover:shadow-[5px_5px_0_0_#DC2626] transition-all duration-200"
                  >
                    <span className="inline-flex px-2 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-black">
                      {card.g}
                    </span>
                    <p className="mt-3 text-[14px] font-black text-[#111827]">
                      {card.topic}
                    </p>
                    <p className="mt-1 text-[11.5px] font-semibold text-[#6B7280] flex items-center gap-1">
                      <FileText className="w-3 h-3 text-[#DC2626]" aria-hidden="true" />
                      {card.sub}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </MotionReveal>

          {/* Card 2: Junior Secondary (Crisp White / Light Gray) */}
          <MotionReveal variant="up" delay={80}>
            <div className="rounded-[24px] bg-[#F7F7F7] border-2 border-[#111827] shadow-[6px_6px_0_0_#111827] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <span className="w-11 h-11 rounded-xl bg-[#111827] border-2 border-[#111827] shadow-[2px_2px_0_0_#DC2626] flex items-center justify-center text-white mb-5">
                  <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-black text-[#111827] uppercase tracking-wider">
                  {SECTION_METAS.junior.badge}
                </p>
                <h3 className="mt-1.5 text-[26px] font-black text-[#111827]">
                  Junior Secondary
                </h3>
                <p className="mt-2.5 text-[14.5px] text-[#374151] leading-relaxed">
                  {SECTION_METAS.junior.homeSummaryLine1}{" "}
                  {SECTION_METAS.junior.homeSummaryLine2}
                </p>
                <div className="mt-6">
                  <Link href={SECTION_METAS.junior.href} className="tne-btn-primary tne-btn-sm">
                    {SECTION_METAS.junior.homeCtaLabel}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 gap-3.5">
                {[
                  { g: "Grade 6", topic: "Tenses & Articles" },
                  { g: "Grade 7", topic: "Active & Passive" },
                  { g: "Grade 8", topic: "Essay Writing" },
                  { g: "Grade 9", topic: "Term Test Prep" },
                ].map((item) => (
                  <div
                    key={item.g}
                    className="rounded-2xl bg-white border-2 border-[#111827] shadow-[4px_4px_0_0_#111827] p-4 flex items-center justify-between gap-2 hover:-translate-y-1 hover:shadow-[5px_5px_0_0_#DC2626] transition-all duration-200"
                  >
                    <div>
                      <p className="text-[11px] font-black text-[#DC2626]">{item.g}</p>
                      <p className="text-[14px] font-extrabold text-[#111827]">{item.topic}</p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-[#111827] shrink-0" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </MotionReveal>

          {/* Card 3: O-Level Section (Bold Black Panel with Red Shadow) */}
          <MotionReveal variant="up" delay={140}>
            <div className="rounded-[24px] bg-[#111827] border-2 border-[#111827] shadow-[6px_6px_0_0_#DC2626] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-white">
              <div className="lg:col-span-5">
                <span className="w-11 h-11 rounded-xl bg-[#DC2626] border-2 border-white shadow-[2px_2px_0_0_#FFFFFF] flex items-center justify-center text-white mb-5">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-black text-[#FCA5A5] uppercase tracking-wider">
                  {SECTION_METAS.olevel.badge}
                </p>
                <h3 className="mt-1.5 text-[26px] font-black text-white">
                  O-Level Section
                </h3>
                <p className="mt-2.5 text-[14.5px] text-white/80 leading-relaxed">
                  {SECTION_METAS.olevel.homeSummaryLine1}{" "}
                  {SECTION_METAS.olevel.homeSummaryLine2}
                </p>
                <div className="mt-6">
                  <Link href={SECTION_METAS.olevel.href} className="tne-btn-white tne-btn-sm">
                    {SECTION_METAS.olevel.homeCtaLabel}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  { tag: "G10", title: "Core Syllabus" },
                  { tag: "G11", title: "Past Papers" },
                  { tag: "EXAM", title: "Marking Schemes" },
                ].map((box) => (
                  <div
                    key={box.title}
                    className="rounded-2xl bg-white border-2 border-[#111827] shadow-[4px_4px_0_0_#DC2626] p-4 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#DC2626] transition-all duration-200"
                  >
                    <span className="inline-flex px-2 py-0.5 rounded bg-[#111827] text-white text-[10px] font-black">
                      {box.tag}
                    </span>
                    <p className="mt-3 text-[14px] font-black text-[#111827]">
                      {box.title}
                    </p>
                    <p className="mt-1 text-[11px] font-bold text-[#DC2626]">
                      Ready to download →
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 5. TNE Notice Board + 3 Easy Steps Row */}
      <section className="tne-container pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <MotionReveal variant="left" className="lg:col-span-7 flex">
            <div className="tne-card flex flex-col w-full">
              <div className="h-[62px] bg-[#DC2626] border-b-2 border-[#111827] px-6 flex items-center justify-between gap-3">
                <h2 className="text-[17px] font-black text-white">TNE Notice Board</h2>
                <span className="tne-pulse-soft px-3.5 h-[26px] rounded-lg bg-white border-2 border-[#111827] text-[#111827] text-[10.5px] font-black inline-flex items-center">
                  NEW
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  {data.notices.slice(0, 3).map((notice) => (
                    <div
                      key={notice.id}
                      className="rounded-xl bg-[#FAFAFA] border-2 border-[#111827] px-4 py-3 flex items-start gap-3 hover:translate-x-1 transition-transform"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-2 h-[32px] rounded-sm bg-[#DC2626] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[15px] font-extrabold text-[#111827] leading-snug">
                          {notice.title}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-[#374151] leading-relaxed">
                          {notice.description}
                        </p>
                      </div>
                    </div>
                  ))}
                  {data.notices.length === 0 && (
                    <div className="rounded-xl bg-[#FAFAFA] border-2 border-[#111827] px-4 py-5 text-[13px] text-[#6B7280]">
                      No new announcements right now.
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

          <MotionReveal variant="right" delay={80} className="lg:col-span-5 flex">
            <div className="tne-card-red-shadow p-6 sm:p-7 flex flex-col justify-between w-full gap-4">
              <div>
                <span className="tne-hashtag bg-[#FEF2F2] text-[#DC2626] text-[11px]">
                  #HowItWorks
                </span>
                <h2 className="mt-3 text-[22px] font-black text-[#111827]">
                  3 Simple Steps
                </h2>
              </div>

              <div className="space-y-3">
                {[
                  { num: "01", title: "Sign In or Join Free", sub: "Student or Teacher account" },
                  { num: "02", title: "Download Notes & PDFs", sub: "Organized by grade & folder" },
                  { num: "03", title: "Take Weekly Quiz", sub: "Instant score & explanations" },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="rounded-xl bg-[#FAFAFA] border-2 border-[#111827] p-3.5 flex items-center gap-3.5 hover:-translate-y-1 hover:shadow-[4px_4px_0_0_#DC2626] transition-all duration-200"
                  >
                    <span className="w-10 h-10 rounded-lg bg-[#111827] text-white text-[14px] font-black flex items-center justify-center shrink-0">
                      {step.num}
                    </span>
                    <div>
                      <p className="text-[14px] font-black text-[#111827]">{step.title}</p>
                      <p className="text-[12px] font-semibold text-[#6B7280]">{step.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
