export default function CreativeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Soft warm drifting blobs */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#FEE2E2]/60 blur-3xl tne-blob-drift" />
      <div className="absolute top-12 -right-24 w-80 h-80 rounded-full bg-[#FEF3C7]/65 blur-3xl tne-blob-drift-delayed" />
      <div className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#FEE2E2]/45 blur-3xl tne-blob-drift" />

      {/* Paper airplane + dashed trail (top-left) */}
      <svg
        className="hidden sm:block absolute top-10 left-[4%] w-24 h-20 text-[#B91C1C]/25 tne-float"
        viewBox="0 0 120 90"
        fill="none"
      >
        <path
          d="M6 78C26 70 40 50 56 44C70 38 78 30 88 22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <path
          d="M110 10L78 24L90 31L96 44L110 10Z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          fill="#FEE2E2"
        />
        <path d="M90 31L110 10" stroke="currentColor" strokeWidth="2" />
      </svg>

      {/* Twinkling four-point sparkles */}
      <svg
        className="absolute top-16 right-[12%] w-8 h-8 text-[#DC2626]/40 tne-twinkle"
        viewBox="0 0 32 32"
        fill="currentColor"
      >
        <path d="M16 2L19.5 12.5L30 16L19.5 19.5L16 30L12.5 19.5L2 16L12.5 12.5L16 2Z" />
      </svg>

      <svg
        className="hidden md:block absolute bottom-16 left-[12%] w-6 h-6 text-[#F59E0B]/55 tne-twinkle-delayed"
        viewBox="0 0 32 32"
        fill="currentColor"
      >
        <path d="M16 2L19.5 12.5L30 16L19.5 19.5L16 30L12.5 19.5L2 16L12.5 12.5L16 2Z" />
      </svg>

      {/* Floating open book doodle */}
      <svg
        className="hidden lg:block absolute bottom-10 right-[8%] w-16 h-14 text-[#B91C1C]/22 tne-float-delayed"
        viewBox="0 0 64 52"
        fill="none"
      >
        <path
          d="M32 14C24 8 12 8 6 12V44C12 40 24 40 32 46C40 40 52 40 58 44V12C52 8 40 8 32 14Z"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          fill="#FEF2F2"
        />
        <path d="M32 14V46" stroke="currentColor" strokeWidth="2.5" />
      </svg>

      {/* Subtle ABC letter stamp */}
      <span className="hidden xl:inline-block absolute top-1/2 left-[2%] -rotate-12 text-[18px] font-black tracking-widest text-[#B91C1C]/15 tne-float">
        ABC
      </span>
    </div>
  );
}
