import Link from "next/link";

export default function NotFound() {
  return (
    <div className="tne-container py-24 text-center">
      <div className="max-w-md mx-auto tne-card border-t-[3px] border-t-[#C41E2A]">
        <div className="p-10">
          <p className="tne-eyebrow">404 — Page Not Found</p>
          <h1 className="mt-3 font-display text-[28px] font-extrabold text-[#1C1917] tracking-tight">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-2.5 font-editorial text-[14.5px] text-[#57534E]">
            Please choose Grades 1–11 from the TN English Academy home page.
          </p>
          <Link href="/" className="tne-btn-primary tne-btn-sm mt-7">
            Back to TNE Home →
          </Link>
        </div>
      </div>
    </div>
  );
}
