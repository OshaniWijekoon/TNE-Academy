import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import TeacherDashboard from "@/components/teacher/TeacherDashboard";
import { getCurrentSession } from "@/lib/auth";
import { readPublicAcademyData } from "@/lib/store";
import { getStorageMode } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Teacher Portal",
};

export default async function TeacherPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?role=teacher&next=/teacher");
  }

  if (session.role !== "teacher") {
    return (
      <div className="tne-container py-20 text-center">
        <div className="max-w-md mx-auto tne-card border-t-[3px] border-t-[#C41E2A]">
          <div className="p-10">
            <div className="w-14 h-14 rounded-none bg-[#FDF4F4] border border-[#EBC8CB] text-[#C41E2A] flex items-center justify-center mx-auto mb-5">
              <ShieldAlert className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-display text-[26px] font-extrabold text-[#1C1917]">
              Teacher Access Only
            </h1>
            <p className="mt-2.5 font-editorial text-[14.5px] text-[#57534E]">
              You are signed in as a student (<strong>{session.fullName}</strong>). This portal
              is reserved for TNE Academy teachers.
            </p>
            <div className="mt-7 flex flex-col gap-3">
              <Link
                href={`/grade/${session.gradeId || 1}`}
                className="tne-btn-primary tne-btn-sm w-full"
              >
                Go Back to Grade {session.gradeId || 1} →
              </Link>
              <Link href="/" className="tne-btn-secondary tne-btn-sm w-full">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const data = await readPublicAcademyData();

  return (
    <TeacherDashboard
      initialData={data}
      storageMode={getStorageMode()}
      teacherName={session.fullName}
    />
  );
}
