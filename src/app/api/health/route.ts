import { NextResponse } from "next/server";
import { getStorageMode, supabaseHealthCheck } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const storage = getStorageMode();
  const { searchParams } = new URL(request.url);
  const checkDb = searchParams.get("check") === "db";

  if (checkDb && storage === "supabase") {
    const db = await supabaseHealthCheck();
    return NextResponse.json(
      {
        ok: db.ok,
        storage,
        tables: db.tables,
        hint: db.hint,
      },
      { status: db.ok ? 200 : 503 }
    );
  }

  return NextResponse.json({
    ok: true,
    storage,
  });
}
