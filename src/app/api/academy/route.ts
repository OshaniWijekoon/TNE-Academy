import { NextResponse } from "next/server";
import { readPublicAcademyData } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await readPublicAcademyData();
  return NextResponse.json(data);
}
