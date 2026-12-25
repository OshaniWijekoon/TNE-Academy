import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CreativeBackdrop from "@/components/CreativeBackdrop";
import MotionReveal from "@/components/MotionReveal";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentSession } from "@/lib/auth";
import { isSafeNextPath } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; role?: string }>;
}) {
  const params = await searchParams;
  const safeNext = isSafeNextPath(params.next);
  const initialRole = params.role === "teacher" ? "teacher" : "student";

  const session = await getCurrentSession();
  if (session) {
    if (safeNext) redirect(safeNext);
    redirect(session.role === "teacher" ? "/teacher" : `/grade/${session.gradeId || 1}`);
  }

  return (
    <div className="relative py-10 sm:py-14 overflow-hidden">
      <CreativeBackdrop />
      <div className="tne-container relative max-w-[1060px]">
        <MotionReveal variant="scale">
          <LoginForm initialRole={initialRole} nextPath={safeNext} />
        </MotionReveal>
      </div>
    </div>
  );
}
