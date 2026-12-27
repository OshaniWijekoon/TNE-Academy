import Link from "next/link";
import { CalendarDays } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";
import type { GradeData, SectionMeta } from "@/lib/types";

interface SectionHubPageProps {
  section: SectionMeta;
  grades: GradeData[];
}

export default function SectionHubPage({ section, grades }: SectionHubPageProps) {
  const gridClasses =
    section.id === "primary"
      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6"
      : section.id === "junior"
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7"
        : "grid grid-cols-1 md:grid-cols-2 gap-8";

  return (
    <div>
      {/* Full-Width Crimson Editorial Banner */}
      <section className="tne-crimson-canvas py-14 sm:py-16 text-white">
        <div className="tne-container">
          <MotionReveal variant="up">
            <nav
              aria-label="Breadcrumb"
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 mb-4"
            >
              <Link href="/" className="hover:text-white transition-colors">
                TNE Home
              </Link>
              <span className="mx-2.5">/</span>
              <span className="text-white">{section.title}</span>
            </nav>

            <h1 className="font-display text-[34px] sm:text-[44px] font-extrabold tracking-tight leading-tight">
              {section.title}
            </h1>
            <p className="mt-3 font-editorial text-[16.5px] text-white/90 max-w-2xl leading-relaxed">
              {section.subtitle}
            </p>
          </MotionReveal>
        </div>
      </section>

      <div className="tne-container py-14 sm:py-16">
        {/* Grade Cards Grid */}
        <div className={gridClasses}>
          {grades.map((grade, idx) => (
            <MotionReveal key={grade.id} variant="up" delay={idx * 65} className="flex">
              <div className="tne-card tne-card-hover flex flex-col justify-between min-h-[268px] w-full">
                <div>
                  <div className="h-[3px] bg-[#C41E2A]" />
                  <div className="p-6">
                    <p className="font-editorial italic text-[14px] text-[#C41E2A]">
                      Grade {grade.paddedId}
                    </p>
                    <h2 className="mt-3 font-display text-[25px] font-extrabold text-[#1C1917] leading-tight tracking-tight">
                      {grade.name}
                    </h2>
                    <p className="mt-2.5 font-editorial text-[14px] text-[#57534E] leading-relaxed">
                      {grade.shortTopic}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <Link
                    href={`/grade/${grade.id}`}
                    className="tne-btn-primary tne-btn-sm w-full"
                  >
                    Open Grade {grade.id} →
                  </Link>
                </div>
              </div>
            </MotionReveal>
          ))}
        </div>

        {/* Clean Timetable Banner */}
        <MotionReveal variant="scale" delay={120}>
          <section className="mt-14 rounded-none bg-[#FBF8F6] border border-[#E6DFDB] border-l-[3px] border-l-[#C41E2A] p-8 sm:px-12 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <p className="tne-eyebrow">Student Support</p>
              <h2 className="mt-1 font-display text-[22px] font-extrabold text-[#1C1917]">
                Easy Access for Every Student
              </h2>
              <p className="mt-2 font-editorial text-[15px] text-[#57534E] leading-relaxed">
                Every grade page has its own organized folder for PDF notes, a weekly homework box,
                and an interactive self-check quiz so students can practice right from their phone or
                laptop.
              </p>
            </div>

            <Link href="/timetable" className="tne-btn-secondary shrink-0">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              View Timetable
            </Link>
          </section>
        </MotionReveal>
      </div>
    </div>
  );
}
