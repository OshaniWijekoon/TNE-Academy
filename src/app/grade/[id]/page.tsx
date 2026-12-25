import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ClassFilesBrowser from "@/components/grade/ClassFilesBrowser";
import HomeworkSidebar from "@/components/grade/HomeworkSidebar";
import InteractiveQuiz from "@/components/grade/InteractiveQuiz";
import MotionReveal from "@/components/MotionReveal";
import { getCurrentSession } from "@/lib/auth";
import { buildWhatsAppUrl, readPublicAcademyData } from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await context.params;
  const gradeId = Number(id);
  if (!Number.isInteger(gradeId) || gradeId < 1 || gradeId > 11) {
    return { title: "Grade Not Found" };
  }
  return {
    title: `Grade ${gradeId} English`,
  };
}

export default async function GradeDetailPage(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  const gradeId = Number(id);

  if (!Number.isInteger(gradeId) || gradeId < 1 || gradeId > 11) {
    notFound();
  }

  const session = await getCurrentSession();
  if (!session) redirect(`/login?next=/grade/${gradeId}`);

  const data = await readPublicAcademyData();
  const grade = data.grades.find((g) => g.id === gradeId);
  if (!grade) {
    notFound();
  }

  const section = SECTION_METAS[grade.section];
  const prevHref = grade.id === 1 ? "/" : `/grade/${grade.id - 1}`;
  const prevLabel = grade.id === 1 ? "← Home" : `← Grade ${grade.id - 1}`;
  const nextHref = grade.id === 11 ? "/timetable" : `/grade/${grade.id + 1}`;
  const nextLabel = grade.id === 11 ? "Timetable →" : `Grade ${grade.id + 1} →`;

  const whatsappUrl = buildWhatsAppUrl(
    data.contact,
    `Hello TNE! I have a question about Grade ${grade.id} English.`
  );

  return (
    <div className="tne-container pt-10 pb-8">
      {/* Hero Header Strip */}
      <MotionReveal variant="up">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div>
            <nav aria-label="Breadcrumb" className="text-[13px] font-semibold text-[#6B7280] mb-3.5">
              <Link href="/" className="hover:text-[#B91C1C] transition-colors">
                TNE Home
              </Link>
              <span className="mx-2">/</span>
              <Link href={section.href} className="hover:text-[#B91C1C] transition-colors">
                {section.shortNavLabel}
              </Link>
              <span className="mx-2">/</span>
              <span className="text-[#B91C1C] font-bold">{grade.name}</span>
            </nav>

            <span className="inline-flex items-center px-4 h-7 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px] font-extrabold tracking-wide">
              GRADE {grade.paddedId}
            </span>

            <h1 className="mt-3 text-[34px] sm:text-[42px] font-black text-[#111827] tracking-tight leading-tight">
              {grade.name} English
            </h1>
            <p className="mt-2 text-[16px] text-[#4B5563] max-w-2xl">
              {grade.description}
            </p>
          </div>

          {/* Prev / Next Grade Tactile Pill Buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href={prevHref} className="tne-btn-secondary tne-btn-sm whitespace-nowrap">
              {prevLabel}
            </Link>
            <Link href={nextHref} className="tne-btn-soft tne-btn-sm whitespace-nowrap">
              {nextLabel}
            </Link>
          </div>
        </div>
      </MotionReveal>

      {/* Main Content: Left Class Files + Right Homework Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <MotionReveal variant="left" delay={60} className="lg:col-span-8">
          <ClassFilesBrowser
            gradeId={grade.id}
            paddedId={grade.paddedId}
            files={grade.files}
            driveFolderUrl={grade.driveFolderUrl}
          />
        </MotionReveal>
        <MotionReveal variant="right" delay={120} className="lg:col-span-4">
          <HomeworkSidebar
            gradeId={grade.id}
            tasks={grade.tasks}
            whatsappUrl={whatsappUrl}
          />
        </MotionReveal>
      </div>

      {/* Interactive Quiz Section */}
      <MotionReveal variant="up" delay={150}>
        <InteractiveQuiz
          gradeId={grade.id}
          questions={grade.quizQuestions}
          googleFormUrl={grade.googleFormUrl}
          defaultStudentName={session.fullName}
        />
      </MotionReveal>
    </div>
  );
}
