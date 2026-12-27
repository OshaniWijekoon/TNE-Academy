import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-[#E6DFDB] mt-20">
      <div className="h-[2px] bg-[#C41E2A]" />
      <div className="tne-container py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3.5 group">
          <span className="w-[42px] h-[36px] rounded-none bg-[#C41E2A] group-hover:bg-[#991520] transition-colors flex items-center justify-center text-white text-[13px] font-extrabold tracking-[0.12em] shrink-0">
            TNE
          </span>
          <span className="flex flex-col leading-snug">
            <span className="text-[15px] font-extrabold text-[#1C1917] tracking-tight">
              TN English Academy
            </span>
            <span className="font-editorial italic text-[13px] text-[#57534E]">
              Grades 1–11 Learning Studio — Notes, Worksheets &amp; Quizzes
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1C1917]">
          <Link href="/login" className="hover:text-[#C41E2A] transition-colors">
            Sign In
          </Link>
          <span aria-hidden="true" className="text-[#D6CCC7]">
            /
          </span>
          <Link href="/signup" className="hover:text-[#C41E2A] transition-colors">
            Sign Up
          </Link>
          <span aria-hidden="true" className="text-[#D6CCC7]">
            /
          </span>
          <Link href="/teacher" className="hover:text-[#C41E2A] transition-colors">
            Teacher Portal
          </Link>
          <span aria-hidden="true" className="text-[#D6CCC7]">
            /
          </span>
          <span className="font-editorial italic normal-case tracking-normal text-[12.5px] font-normal text-[#57534E]">
            © 2026 TN English Academy
          </span>
        </div>
      </div>
    </footer>
  );
}
