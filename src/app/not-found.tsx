import Link from "next/link";

export default function NotFound() {
  return (
    <div className="tne-container py-20 text-center">
      <div className="max-w-md mx-auto tne-card">
        <div className="h-2.5 bg-[#DC2626] border-b-2 border-[#111827]" />
        <div className="p-10">
          <span className="tne-hashtag bg-[#FEF2F2] text-[#DC2626] text-[11px]">
            404 · PAGE NOT FOUND
          </span>
          <h1 className="mt-4 text-[28px] font-black text-[#111827]">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-2.5 text-[14px] text-[#4B5563]">
            Please choose Grades 1–11 from the TN English Academy home page.
          </p>
          <Link href="/" className="tne-btn-primary mt-6 text-[14px]">
            Back to TNE Home →
          </Link>
        </div>
      </div>
    </div>
  );
}
