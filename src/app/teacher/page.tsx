import type { Metadata } from "next";
import TeacherDashboard from "@/components/teacher/TeacherDashboard";
import { isTeacherAuthenticated } from "@/lib/auth";
import { readPublicAcademyData } from "@/lib/store";
import { getStorageMode } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Teacher Portal",
};

export default async function TeacherPage() {
  const [data, authenticated] = await Promise.all([
    readPublicAcademyData(),
    isTeacherAuthenticated(),
  ]);

  return (
    <TeacherDashboard
      initialData={data}
      initialAuthenticated={authenticated}
      storageMode={getStorageMode()}
    />
  );
}
