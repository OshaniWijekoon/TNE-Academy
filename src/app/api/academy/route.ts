import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { readPublicAcademyData } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  const data = await readPublicAcademyData();
  if (session.role !== "teacher") {
    return NextResponse.json({ ...data, students: [], quizSubmissions: [] });
  }
  return NextResponse.json(data);
}
