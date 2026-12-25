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
        <div className="max-w-md mx-auto tne-card">
          <div className="h-2.5 bg-[#DC2626] border-b-2 border-[#111827]" />
          <div className="p-10">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] border-2 border-[#111827] shadow-[3px_3px_0_0_#111827] text-[#DC2626] flex items-center justify-center mx-auto mb-5">
              <ShieldAlert className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="text-[26px] font-black text-[#111827]">
              Teacher Access Only
            </h1>
            <p className="mt-2.5 text-[14px] text-[#4B5563]">
              You are signed in as a student (<strong>{session.fullName}</strong>). This portal
              is reserved for TNE Academy teachers.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href={`/grade/${session.gradeId || 1}`}
                className="tne-btn-primary w-full text-[14px]"
              >
                Go Back to Grade {session.gradeId || 1} →
              </Link>
              <Link href="/" className="tne-btn-secondary w-full text-[14px]">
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
