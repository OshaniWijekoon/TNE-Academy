import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t-2 border-[#111827] min-h-[120px] mt-16 pb-28 sm:pb-32 pt-8 flex items-start">
      <div className="tne-container w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="w-[44px] h-[34px] rounded-[9px] bg-[#DC2626] border-2 border-[#111827] shadow-[3px_3px_0_0_#111827] flex items-center justify-center text-white text-[13px] font-black shrink-0 group-hover:-translate-y-0.5 transition-transform">
            TNE
          </span>
          <span className="flex flex-col leading-snug">
            <span className="text-[15px] font-black text-[#111827]">
              TN English Academy
            </span>
            <span className="text-[12px] font-semibold text-[#4B5563]">
              Grades 1–11 Learning Hub · Interactive Notes, Worksheets &amp; Quizzes
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-[12px] font-extrabold text-[#111827]">
          <Link href="/login" className="hover:text-[#DC2626] transition-colors">
            Sign In
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            ·
          </span>
          <Link href="/signup" className="hover:text-[#DC2626] transition-colors">
            Sign Up
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            ·
          </span>
          <Link href="/teacher" className="hover:text-[#DC2626] transition-colors">
            Teacher Portal
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            ·
          </span>
          <span className="text-[#6B7280] font-bold">© 2026 TN English Academy</span>
        </div>
      </div>
    </footer>
  );
}
