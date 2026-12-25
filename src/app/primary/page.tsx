import type { Metadata } from "next";
import SectionHubPage from "@/components/SectionHubPage";
import { readPublicAcademyData } from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Primary Section (Grades 1–5)",
};

export default async function PrimaryPage() {
  const data = await readPublicAcademyData();
  const grades = data.grades.filter((g) => g.section === "primary");
  return <SectionHubPage section={SECTION_METAS.primary} grades={grades} />;
}
