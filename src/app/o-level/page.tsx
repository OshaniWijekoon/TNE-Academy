import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SectionHubPage from "@/components/SectionHubPage";
import { getCurrentSession } from "@/lib/auth";
import { readPublicAcademyData } from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "O-Level Section (Grades 10–11)",
};

export default async function OLevelPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/o-level");

  const data = await readPublicAcademyData();
  const grades = data.grades.filter((g) => g.section === "olevel");
  return <SectionHubPage section={SECTION_METAS.olevel} grades={grades} />;
}
