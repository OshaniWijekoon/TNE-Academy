export default function CreativeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Top-Left: Red semicircle badge with crisp black outline & open book doodle */}
      <svg
        className="hidden md:block absolute top-12 left-[4%] lg:left-[6%] w-24 h-24 tne-float"
        viewBox="0 0 110 110"
        fill="none"
      >
        <path
          d="M12 64C12 37.5 33.5 16 60 16C86.5 16 100 36 100 64H12Z"
          fill="#DC2626"
          stroke="#111827"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect
          x="30"
          y="36"
          width="48"
          height="36"
          rx="8"
          fill="#FFFFFF"
          stroke="#111827"
          strokeWidth="3"
        />
        <path d="M54 36V72" stroke="#111827" strokeWidth="2.5" />
        <path d="M38 48H48M38 56H46M60 48H70M60 56H68" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        <text x="55" y="92" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="900">
          HELLO!
        </text>
      </svg>

      {/* Top-Right: Crisp White & Red triangle sticker */}
      <svg
        className="hidden md:block absolute top-10 right-[4%] lg:right-[6%] w-24 h-24 tne-float-delayed"
        viewBox="0 0 110 110"
        fill="none"
      >
        <polygon
          points="56,10 100,90 12,90"
          fill="#FFFFFF"
          stroke="#111827"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <polygon
          points="56,28 84,80 28,80"
          fill="#FEF2F2"
          stroke="#DC2626"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="56" cy="56" r="10" fill="#111827" />
        <path d="M50 56L54 60L62 52" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Mid-Left: Tilted White/Black ABC stamp */}
      <div className="hidden lg:flex absolute top-[260px] left-[5%] -rotate-6 w-20 h-20 rounded-2xl bg-white border-[3px] border-[#111827] shadow-[4px_4px_0_0_#DC2626] flex-col items-center justify-center tne-float-delayed">
        <span className="text-[20px] font-black text-[#111827] leading-none tracking-tight">
          ABC
        </span>
        <span className="mt-1 px-2 py-0.5 rounded bg-[#DC2626] text-white text-[9px] font-black tracking-wider">
          1–11
        </span>
      </div>

      {/* Mid-Right: Solid Black arch badge with crisp White/Red A+ stamp */}
      <div className="hidden lg:flex absolute top-[250px] right-[5%] rotate-6 w-24 h-20 rounded-t-full rounded-b-2xl bg-[#111827] border-[3px] border-[#111827] shadow-[5px_5px_0_0_#DC2626] flex-col items-center justify-center tne-float">
        <span className="text-[26px] font-black text-white leading-none">A+</span>
        <span className="text-[10px] font-extrabold text-[#FEF2F2] tracking-widest mt-0.5">
          LEARN
        </span>
      </div>

      {/* Subtle animated black/red dashed paper-plane flight trail (top-center-right) */}
      <svg
        className="hidden lg:block absolute top-[18px] right-[16%] w-40 h-16 opacity-80"
        viewBox="0 0 160 64"
        fill="none"
      >
        <path
          d="M6 52C38 48 64 14 106 24C120 27 128 24 134 20"
          stroke="#111827"
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeLinecap="round"
          className="tne-dash-flow"
        />
        <g className="tne-float">
          <polygon
            points="154,12 130,18 139,23 144,32"
            fill="#DC2626"
            stroke="#111827"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M139 23L154 12" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      </svg>

      {/* Subtle animated red dashed curl accent (left-mid) */}
      <svg
        className="hidden lg:block absolute top-[156px] left-[13%] w-28 h-14 opacity-70"
        viewBox="0 0 112 56"
        fill="none"
      >
        <path
          d="M4 12C28 2 44 42 74 36C90 32 100 22 108 16"
          stroke="#DC2626"
          strokeWidth="2.2"
          strokeDasharray="6 6"
          strokeLinecap="round"
          className="tne-dash-flow"
        />
      </svg>
    </div>
  );
}
