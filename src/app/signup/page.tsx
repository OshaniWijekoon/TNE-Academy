import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CreativeBackdrop from "@/components/CreativeBackdrop";
import MotionReveal from "@/components/MotionReveal";
import SignupForm from "@/components/auth/SignupForm";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Join Free · Sign Up",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const session = await getCurrentSession();
  if (session) {
    redirect(session.role === "teacher" ? "/teacher" : `/grade/${session.gradeId || 1}`);
  }

  const params = await searchParams;
  const initialRole = params.role === "teacher" ? "teacher" : "student";

  return (
    <div className="relative py-10 sm:py-14 overflow-hidden">
      <CreativeBackdrop />
      <div className="tne-container relative max-w-[1120px]">
        <MotionReveal variant="scale">
          <SignupForm initialRole={initialRole} />
        </MotionReveal>
      </div>
    </div>
  );
}
