import Link from "next/link";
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
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        : "grid grid-cols-1 md:grid-cols-2 gap-10";

  return (
    <div className="tne-container pt-12 pb-8">
      {/* Breadcrumb & Header */}
      <div className="mb-10">
        <nav aria-label="Breadcrumb" className="text-[13px] font-semibold text-[#6B7280] mb-4">
          <Link href="/" className="hover:text-[#B91C1C] transition-colors">
            TNE Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[#B91C1C] font-bold">{section.title}</span>
        </nav>

        <h1 className="text-[32px] sm:text-[40px] font-black text-[#111827] tracking-tight leading-tight">
          {section.title}
        </h1>
        <p className="mt-3 text-[16px] text-[#4B5563] max-w-2xl">
          {section.subtitle}
        </p>
      </div>

      {/* Grade Cards Grid */}
      <div className={gridClasses}>
        {grades.map((grade) => (
          <div
            key={grade.id}
            className="tne-card tne-card-hover flex flex-col justify-between min-h-[260px]"
          >
            <div>
              <div className="h-2 bg-[#B91C1C]" />
              <div className="p-6">
                <span className="inline-flex items-center px-4 h-[30px] rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-extrabold tracking-wide">
                  GRADE {grade.paddedId}
                </span>
                <h2 className="mt-6 text-[26px] font-black text-[#111827] leading-tight">
                  {grade.name}
                </h2>
                <p className="mt-2 text-[14px] text-[#4B5563] leading-relaxed">
                  {grade.shortTopic}
                </p>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2">
              <Link
                href={`/grade/${grade.id}`}
                className="w-full h-[44px] rounded-full bg-[#B91C1C] hover:bg-[#991B1B] transition-colors text-white text-[14px] font-bold inline-flex items-center justify-center"
              >
                Open Grade {grade.id} →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Help Banner */}
      <section className="mt-14 rounded-[20px] bg-[#FEF2F2] border border-[#FECACA] p-8 sm:px-12 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-3xl">
          <h2 className="text-[22px] font-black text-[#111827]">
            Easy Access for Every Student
          </h2>
          <p className="mt-2.5 text-[15px] text-[#4B5563] leading-relaxed">
            Every grade page has its own organized folder for PDF notes, a weekly homework box,
            and an interactive self-check quiz so students can practice right from their phone or
            laptop.
          </p>
        </div>

        <Link
          href="/timetable"
          className="shrink-0 h-12 px-9 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] transition-colors text-white text-[14px] font-bold inline-flex items-center justify-center"
        >
          View Timetable
        </Link>
      </section>
    </div>
  );
}
