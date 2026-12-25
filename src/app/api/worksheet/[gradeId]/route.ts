import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { buildWorksheetPdf } from "@/lib/pdf-generator";
import { readAcademyData } from "@/lib/store";
import type { FolderKey } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_FOLDERS: FolderKey[] = ["notes", "grammar", "past_papers"];

export async function GET(
  request: Request,
  context: { params: Promise<{ gradeId: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to download class worksheets." },
      { status: 401 }
    );
  }

  const { gradeId } = await context.params;
  const parsedId = Number(gradeId);
  if (!Number.isInteger(parsedId) || parsedId < 1 || parsedId > 11) {
    return NextResponse.json({ error: "Invalid grade ID" }, { status: 400 });
  }

  const data = await readAcademyData();
  const grade = data.grades.find((g) => g.id === parsedId);
  if (!grade) {
    return NextResponse.json({ error: "Grade not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const folderParam = searchParams.get("folder") as FolderKey | null;
  const folder = folderParam && ALLOWED_FOLDERS.includes(folderParam) ? folderParam : undefined;

  const pdfBuffer = buildWorksheetPdf(grade, folder);

  const filename =
    folder === "notes"
      ? `Grade_${grade.id}_Week_01_Notes.pdf`
      : folder === "grammar"
        ? `Grade_${grade.id}_Grammar_Guide.pdf`
        : folder === "past_papers"
          ? `Grade_${grade.id}_Sample_Paper.pdf`
          : `Grade_${grade.id}_Week_01_Worksheet.pdf`;

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
