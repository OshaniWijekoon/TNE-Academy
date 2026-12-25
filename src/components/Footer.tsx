import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white/85 backdrop-blur border-t-2 border-[#F1E5E5] min-h-[120px] mt-16 pb-28 sm:pb-32 pt-8 flex items-start">
      <div className="tne-container w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="w-[44px] h-[34px] rounded-[10px] bg-gradient-to-b from-[#DC2626] to-[#B91C1C] border-2 border-[#991B1B] shadow-[0_3px_0_0_#7F1D1D] flex items-center justify-center text-white text-[13px] font-black shrink-0 group-hover:-translate-y-0.5 transition-transform">
            TNE
          </span>
          <span className="flex flex-col leading-snug">
            <span className="text-[15px] font-black text-[#111827]">
              TN English Academy
            </span>
            <span className="text-[12px] font-medium text-[#4B5563]">
              Grades 1–11 Learning Hub · Interactive Notes, Worksheets &amp; Quizzes
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-[12px] font-bold text-[#6B7280]">
          <Link href="/login" className="text-[#4B5563] hover:text-[#B91C1C] transition-colors">
            Sign In
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            ·
          </span>
          <Link href="/signup" className="text-[#4B5563] hover:text-[#B91C1C] transition-colors">
            Sign Up
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            ·
          </span>
          <Link href="/teacher" className="text-[#4B5563] hover:text-[#B91C1C] transition-colors">
            Teacher Portal
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            ·
          </span>
          <span>© 2026 TN English Academy (TNE)</span>
        </div>
      </div>
    </footer>
  );
}
