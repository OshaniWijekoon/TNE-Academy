import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#F9FAFB] border-t border-[#E5E7EB] min-h-[120px] mt-16 flex items-center">
      <div className="tne-container w-full py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="w-[42px] h-[32px] rounded-[7px] bg-[#B91C1C] group-hover:bg-[#991B1B] transition-colors flex items-center justify-center text-white text-[13px] font-black shrink-0">
            TNE
          </span>
          <span className="flex flex-col leading-snug">
            <span className="text-[15px] font-extrabold text-[#111827]">
              TN English Academy
            </span>
            <span className="text-[12px] text-[#4B5563]">
              Grades 1–11 Learning Hub · Interactive Notes, Worksheets &amp; Quizzes
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-[12px] font-medium text-[#6B7280]">
          <Link
            href="/teacher"
            className="text-[#4B5563] hover:text-[#B91C1C] font-semibold transition-colors"
          >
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
