import Link from "next/link";

export default function NotFound() {
  return (
    <div className="tne-container py-20 text-center">
      <div className="max-w-md mx-auto tne-card">
        <div className="h-2 bg-[#B91C1C]" />
        <div className="p-10">
          <span className="inline-flex items-center px-4 h-7 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-extrabold">
            404 · PAGE NOT FOUND
          </span>
          <h1 className="mt-4 text-[28px] font-black text-[#111827]">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-2.5 text-[14px] text-[#4B5563]">
            Please choose Grades 1–11 from the TN English Academy home page.
          </p>
          <Link
            href="/"
            className="mt-6 px-7 h-11 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] transition-colors text-white text-[14px] font-bold inline-flex items-center justify-center"
          >
            Back to TNE Home →
          </Link>
        </div>
      </div>
    </div>
  );
}
