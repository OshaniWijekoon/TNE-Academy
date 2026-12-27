interface CreativeBackdropProps {
  variant?: "hero" | "light";
}

export default function CreativeBackdrop({ variant = "hero" }: CreativeBackdropProps) {
  if (variant === "light") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Subtle left hand-sketched double speech bubbles */}
        <svg
          className="hidden lg:block absolute top-14 left-8 w-24 h-20 opacity-20"
          viewBox="0 0 110 86"
          fill="none"
        >
          <path
            d="M12 36 C12 22 26 12 44 12 C62 12 76 22 76 36 C76 50 62 60 44 60 C38 60 32 59 27 56 L14 63 L18 50 C14 46 12 41 12 36 Z"
            stroke="#C41E2A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="36" r="2.2" fill="#C41E2A" />
          <circle cx="44" cy="36" r="2.2" fill="#C41E2A" />
          <circle cx="55" cy="36" r="2.2" fill="#C41E2A" />
          <path
            d="M64 46 C64 38 74 32 85 32 C96 32 104 38 104 46 C104 54 96 60 85 60 C82 60 79 59 76 58 L69 63 L71 54 C67 52 64 49 64 46 Z"
            stroke="#C41E2A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>

        {/* Subtle right dashed flight curve + tiny star */}
        <svg
          className="hidden lg:block absolute bottom-16 right-8 w-36 h-20 opacity-25"
          viewBox="0 0 150 80"
          fill="none"
        >
          <path
            d="M6 68 C42 64 68 20 120 26"
            stroke="#C41E2A"
            strokeWidth="1.6"
            strokeDasharray="5 5"
            strokeLinecap="round"
            className="tne-dash-flow"
          />
          <path
            d="M134 14 l3.5 8 8.5 1 -6.5 6 2 8.5 -7.5 -4.5 -7.5 4.5 2 -8.5 -6.5 -6 8.5 -1 z"
            stroke="#C41E2A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Subtle cursive watermark in outer bottom-left corner */}
        <span className="hidden xl:block absolute -bottom-6 left-10 font-script text-[110px] leading-none text-[#C41E2A]/[0.05] -rotate-6">
          study
        </span>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Giant translucent handwritten script watermark sweeping behind center headline */}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-script font-bold text-[150px] sm:text-[220px] lg:text-[290px] leading-none text-white/[0.11] -rotate-6 whitespace-nowrap tracking-tight">
        English!
      </span>

      {/* Top-center hand-sketched ringed globe + white 5-point star */}
      <svg
        className="hidden md:block absolute -top-9 left-[44%] w-32 h-24 tne-float"
        viewBox="0 0 140 100"
        fill="none"
      >
        <circle cx="70" cy="36" r="28" fill="#FFFFFF" fillOpacity="0.14" stroke="#FFFFFF" strokeWidth="2.2" />
        <ellipse
          cx="70"
          cy="38"
          rx="48"
          ry="11"
          transform="rotate(-14 70 38)"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeOpacity="0.88"
        />
        <circle cx="62" cy="28" r="5" fill="#FFFFFF" fillOpacity="0.22" />
        <circle cx="82" cy="44" r="7" fill="#FFFFFF" fillOpacity="0.16" />
      </svg>

      <svg
        className="hidden md:block absolute top-10 left-[30%] w-8 h-8 tne-float-delayed"
        viewBox="0 0 36 36"
        fill="none"
      >
        <path
          d="M18 3 L22 13 L33 14 L25 21 L27 32 L18 26 L9 32 L11 21 L3 14 L14 13 Z"
          fill="#FFFFFF"
        />
      </svg>

      {/* Top-Left tilted handmade paper card ("What's new · Popular Grades") */}
      <div className="hidden xl:block absolute top-12 -left-2 w-[240px] -rotate-[7deg]">
        <div className="absolute -inset-2 bg-white/15 border border-white/30 rotate-3" />
        <div className="relative bg-white p-6 border border-[#E6DFDB] shadow-[0_22px_45px_-20px_rgba(28,25,23,0.45)]">
          <p className="font-editorial italic text-[13px] text-[#C41E2A]">
            What&apos;s new
          </p>
          <p className="mt-1 font-display text-[22px] font-extrabold text-[#1C1917] leading-[1.12] tracking-tight">
            Popular
            <br />
            Grades
          </p>
          <div className="mt-3 pt-2.5 border-t border-[#E6DFDB] flex items-center justify-between">
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#57534E]">
              Primary – O/L
            </span>
            <span className="font-display text-[12px] font-extrabold text-[#C41E2A]">
              01–11
            </span>
          </div>
        </div>
      </div>

      {/* Mid-Left delicate white double speech-bubble sketch */}
      <svg
        className="hidden xl:block absolute top-[46%] left-[7%] w-20 h-16 opacity-70 tne-float"
        viewBox="0 0 110 86"
        fill="none"
      >
        <path
          d="M12 36 C12 22 26 12 44 12 C62 12 76 22 76 36 C76 50 62 60 44 60 C38 60 32 59 27 56 L14 63 L18 50 C14 46 12 41 12 36 Z"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="33" cy="36" r="2.4" fill="#FFFFFF" />
        <circle cx="44" cy="36" r="2.4" fill="#FFFFFF" />
        <circle cx="55" cy="36" r="2.4" fill="#FFFFFF" />
        <path
          d="M64 46 C64 38 74 32 85 32 C96 32 104 38 104 46 C104 54 96 60 85 60 C82 60 79 59 76 58 L69 63 L71 54 C67 52 64 49 64 46 Z"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom-Left tilted gallery photo mat (uncropped hero banner) */}
      <div className="hidden xl:block absolute -bottom-8 left-4 w-[268px] -rotate-[4deg]">
        <div className="bg-white p-2.5 border border-[#E6DFDB] shadow-[0_24px_48px_-20px_rgba(28,25,23,0.48)]">
          <img
            src="/images/tne-home-hero.jpg"
            alt="TNE Academy classroom preview"
            className="w-full h-auto object-contain bg-white"
          />
        </div>
      </div>

      {/* Top-Right tilted gallery photo frame (outdoor learning) + cursive "learn" */}
      <div className="hidden xl:block absolute top-14 -right-2 w-[258px] rotate-[4deg]">
        <span className="font-script font-bold text-[52px] text-white leading-none absolute -top-7 -left-8 -rotate-12 drop-shadow-[0_2px_6px_rgba(0,0,0,0.2)]">
          learn
        </span>
        <div className="bg-white p-2.5 border border-[#E6DFDB] shadow-[0_24px_48px_-20px_rgba(28,25,23,0.48)]">
          <img
            src="/images/tne-learning-outdoor.jpg"
            alt="Teacher guiding a student outdoors"
            className="w-full h-[168px] object-cover object-center"
          />
        </div>
      </div>

      {/* Bottom-Right handcrafted wooden pencil SVG (strictly Red, White, and paper-cream) */}
      <svg
        className="hidden lg:block absolute -bottom-12 right-[11%] w-[165px] h-[250px] rotate-[24deg] drop-shadow-[0_20px_30px_rgba(28,25,23,0.32)] tne-float-delayed"
        viewBox="0 0 120 260"
        fill="none"
      >
        {/* Eraser cap */}
        <path
          d="M28 42 C28 24 38 14 60 14 C82 14 92 24 92 42 L92 60 L28 60 Z"
          fill="#FFFFFF"
          stroke="#1C1917"
          strokeWidth="2.5"
        />
        <path d="M40 24 C47 19 60 18 72 20" stroke="#E6DFDB" strokeWidth="3" strokeLinecap="round" />
        {/* Metal ferrule */}
        <rect x="25" y="56" width="70" height="24" fill="#FBF8F6" stroke="#1C1917" strokeWidth="2.5" />
        <line x1="25" y1="63" x2="95" y2="63" stroke="#C41E2A" strokeWidth="2" />
        <line x1="25" y1="71" x2="95" y2="71" stroke="#C41E2A" strokeWidth="2" />
        {/* Pencil body (3 facets in crisp Red & White) */}
        <rect x="27" y="80" width="22" height="114" fill="#F7E8EA" stroke="#1C1917" strokeWidth="2.2" />
        <rect x="49" y="80" width="22" height="114" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.2" />
        <rect x="71" y="80" width="22" height="114" fill="#F2D9DC" stroke="#1C1917" strokeWidth="2.2" />
        {/* Subtle handwritten label on center facet */}
        <line x1="60" y1="112" x2="60" y2="152" stroke="#C41E2A" strokeWidth="2" strokeDasharray="3 4" />
        {/* Wood cone */}
        <polygon points="27,194 93,194 60,248" fill="#FBF8F6" stroke="#1C1917" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M44 194 L49 201 L55 194 L60 203 L66 194 L72 201 L77 194" stroke="#E6DFDB" strokeWidth="2" strokeLinejoin="round" />
        {/* Crimson graphite tip */}
        <polygon points="50,231 70,231 60,248" fill="#C41E2A" stroke="#1C1917" strokeWidth="2" strokeLinejoin="round" />
      </svg>

      {/* Bottom-Right tiny hand-sketched white raincloud doodle */}
      <svg
        className="hidden xl:block absolute bottom-8 right-[2%] w-16 h-16 opacity-65 tne-float"
        viewBox="0 0 80 80"
        fill="none"
      >
        <path
          d="M22 44 C15 44 10 38 10 32 C10 26 15 21 21 21 C23 14 30 9 38 9 C48 9 56 16 57 25 C64 25 70 30 70 36 C70 41 65 44 59 44 Z"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="26" y1="53" x2="23" y2="62" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <line x1="40" y1="53" x2="37" y2="62" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <line x1="54" y1="53" x2="51" y2="62" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
