import Link from "next/link";
import { buildWhatsAppUrl, readPublicAcademyData } from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await readPublicAcademyData();
  const whatsappUrl = buildWhatsAppUrl(
    data.contact,
    "Hello TNE! I need help finding my English class resources."
  );
  const isExternalWa = whatsappUrl.startsWith("https://");

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        {/* Subtle Geometric Accent Circles on Right */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute right-[40px] top-[10px] w-[360px] h-[360px] rounded-full bg-[#FEF2F2]"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute right-[60px] top-[30px] w-[140px] h-[140px] rounded-full bg-[#FEE2E2]"
        />

        <div className="tne-container relative py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center px-4 h-8 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px] font-bold tracking-wide">
              TNE · GRADES 1 – 11 HUB
            </span>

            <h1 className="mt-6 text-[38px] sm:text-[48px] lg:text-[52px] font-black leading-[1.12] tracking-tight text-[#111827]">
              English Made Simple,
              <br />
              <span className="text-[#B91C1C]">Fun &amp; Easy to Find</span>
            </h1>

            <p className="mt-5 text-[17px] text-[#4B5563] leading-relaxed max-w-[560px]">
              Welcome to TN English Academy. Tap your grade below to open weekly notes,
              grammar worksheets, quizzes, and past papers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#quick-grade-bar"
                className="px-7 h-[52px] rounded-full bg-[#B91C1C] hover:bg-[#991B1B] transition-colors text-white text-[15px] font-bold inline-flex items-center justify-center"
              >
                Find My Grade ↓
              </a>
              <Link
                href="/timetable"
                className="px-7 h-[52px] rounded-full bg-white border-[1.5px] border-[#E5E7EB] hover:border-[#FECACA] hover:text-[#B91C1C] transition-colors text-[#111827] text-[15px] font-bold inline-flex items-center justify-center"
              >
                Class Timetable
              </Link>
            </div>
          </div>

          {/* Right Notice Board Card */}
          <div className="lg:col-span-5">
            <div className="rounded-[20px] bg-white border-[1.5px] border-[#E5E7EB] overflow-hidden shadow-sm">
              <div className="h-[64px] bg-[#B91C1C] px-7 flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-extrabold text-white">TNE Notice Board</h2>
                <span className="px-4 h-[26px] rounded-full bg-white text-[#B91C1C] text-[11px] font-extrabold inline-flex items-center">
                  NEW
                </span>
              </div>

              <div className="p-6 space-y-3.5">
                {data.notices.slice(0, 3).map((notice) => (
                  <div
                    key={notice.id}
                    className="rounded-[12px] bg-[#F9FAFB] px-4 py-3.5 flex items-start gap-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1 w-2 h-[30px] rounded bg-[#B91C1C] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#111827] leading-snug">
                        {notice.title}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#4B5563] leading-relaxed">
                        {notice.description}
                      </p>
                    </div>
                  </div>
                ))}

                {data.notices.length === 0 && (
                  <div className="rounded-[12px] bg-[#F9FAFB] px-4 py-5 text-[13px] text-[#6B7280]">
                    No new announcements right now. Check back before your next class!
                  </div>
                )}

                <a
                  href={whatsappUrl}
                  target={isExternalWa ? "_blank" : undefined}
                  rel={isExternalWa ? "noopener noreferrer" : undefined}
                  className="w-full h-[60px] rounded-[12px] bg-[#FEF2F2] hover:bg-[#FEE2E2] transition-colors px-4 flex items-center justify-center text-center text-[13px] font-bold text-[#B91C1C]"
                >
                  Need help? Message Teacher on WhatsApp →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* One-Tap Quick Grade Jump Bar */}
      <section
        id="quick-grade-bar"
        className="bg-[#F9FAFB] border-y border-[#E5E7EB] py-6 scroll-mt-20"
      >
        <div className="tne-container">
          <p className="text-[13px] font-extrabold text-[#B91C1C] tracking-wide mb-3.5">
            ONE-TAP JUMP · PICK YOUR GRADE
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2.5">
            {data.grades.map((grade) => {
              const isOlevel = grade.id >= 10;
              return (
                <Link
                  key={grade.id}
                  href={`/grade/${grade.id}`}
                  className={`h-[46px] rounded-full border-[1.5px] text-[14px] font-bold inline-flex items-center justify-center transition-colors ${
                    isOlevel
                      ? "bg-[#B91C1C] border-[#B91C1C] text-white hover:bg-[#991B1B]"
                      : "bg-white border-[#E5E7EB] text-[#111827] hover:border-[#B91C1C] hover:text-[#B91C1C]"
                  }`}
                >
                  Grade {grade.id}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore by Section */}
      <section className="tne-container pt-14">
        <h2 className="text-[26px] font-black text-[#111827]">Explore by Section</h2>
        <p className="mt-1.5 text-[15px] text-[#4B5563]">
          Everything organized clearly so students find lessons in seconds.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Primary Card */}
          <div className="tne-card tne-card-hover flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="h-2 bg-[#B91C1C]" />
              <div className="p-7">
                <span className="inline-flex items-center px-4 h-[30px] rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-extrabold">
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
              <Link
                href={SECTION_METAS.primary.href}
                className="px-6 h-[42px] rounded-full bg-[#B91C1C] hover:bg-[#991B1B] transition-colors text-white text-[14px] font-bold inline-flex items-center justify-center"
              >
                {SECTION_METAS.primary.homeCtaLabel}
              </Link>
            </div>
          </div>

          {/* Junior Card */}
          <div className="tne-card tne-card-hover flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="h-2 bg-[#B91C1C]" />
              <div className="p-7">
                <span className="inline-flex items-center px-4 h-[30px] rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-extrabold">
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
              <Link
                href={SECTION_METAS.junior.href}
                className="px-6 h-[42px] rounded-full bg-[#B91C1C] hover:bg-[#991B1B] transition-colors text-white text-[14px] font-bold inline-flex items-center justify-center"
              >
                {SECTION_METAS.junior.homeCtaLabel}
              </Link>
            </div>
          </div>

          {/* O-Level Highlight Card */}
          <div className="rounded-[18px] bg-[#B91C1C] overflow-hidden flex flex-col justify-between min-h-[260px] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl">
            <div className="p-7 pt-9">
              <span className="inline-flex items-center px-4 h-[30px] rounded-full bg-white text-[#B91C1C] text-[12px] font-extrabold">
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
              <Link
                href={SECTION_METAS.olevel.href}
                className="px-6 h-[42px] rounded-full bg-white hover:bg-[#FEF2F2] transition-colors text-[#B91C1C] text-[14px] font-extrabold inline-flex items-center justify-center"
              >
                {SECTION_METAS.olevel.homeCtaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Easy Steps Strip */}
      <section className="tne-container mt-14">
        <div className="rounded-[16px] bg-[#F9FAFB] border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB]">
          <div className="h-[82px] flex items-center justify-center px-6 text-[15px] font-bold text-[#111827]">
            <span className="text-[#B91C1C] font-black mr-1.5">1.</span>
            Tap Your Grade
          </div>
          <div className="h-[82px] flex items-center justify-center px-6 text-[15px] font-bold text-[#111827]">
            <span className="text-[#B91C1C] font-black mr-1.5">2.</span>
            Download Notes &amp; PDFs
          </div>
          <div className="h-[82px] flex items-center justify-center px-6 text-[15px] font-bold text-[#111827]">
            <span className="text-[#B91C1C] font-black mr-1.5">3.</span>
            Take Weekly Quiz
          </div>
        </div>
      </section>
    </div>
  );
}
