import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SectionHubPage from "@/components/SectionHubPage";
import { getCurrentSession } from "@/lib/auth";
import { readPublicAcademyData } from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Primary Section (Grades 1–5)",
};

export default async function PrimaryPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/primary");

  const data = await readPublicAcademyData();
  const grades = data.grades.filter((g) => g.section === "primary");
  return <SectionHubPage section={SECTION_METAS.primary} grades={grades} />;
}
