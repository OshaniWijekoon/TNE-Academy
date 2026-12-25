import type { Metadata } from "next";
import SectionHubPage from "@/components/SectionHubPage";
import { readPublicAcademyData } from "@/lib/store";
import { SECTION_METAS } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Junior Secondary (Grades 6–9)",
};

export default async function JuniorPage() {
  const data = await readPublicAcademyData();
  const grades = data.grades.filter((g) => g.section === "junior");
  return <SectionHubPage section={SECTION_METAS.junior} grades={grades} />;
}
