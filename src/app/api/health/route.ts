import { NextResponse } from "next/server";
import { getEnvDiagnostics, getStorageMode, supabaseHealthCheck } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const storage = getStorageMode();
  const { searchParams } = new URL(request.url);
  const checkDb = searchParams.get("check") === "db";

  if (checkDb) {
    const env = getEnvDiagnostics();
    if (storage === "supabase") {
      const db = await supabaseHealthCheck();
      return NextResponse.json(
        {
          ok: db.ok,
          storage,
          env,
          tables: db.tables,
          httpStatus: db.httpStatus,
          supabaseError: db.supabaseError,
          hint: db.hint,
        },
        { status: db.ok ? 200 : 503 }
      );
    }

    const missing: string[] = [];
    if (!env.hasUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!env.hasKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");

    return NextResponse.json(
      {
        ok: false,
        storage,
        env,
        hint: `Missing Vercel Environment Variable(s): ${missing.join(", ")}. Add them in Vercel -> Project Settings -> Environment Variables, then click Redeploy.`,
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    ok: true,
    storage,
  });
}
