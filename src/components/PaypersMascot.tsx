"use client";

export function MascotIcon({ className = "h-9 w-9" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/mascot.png"
      alt="Oh My Cost"
      className={`object-contain ${className}`}
    />
  );
}

export function SketchReceiptIllustration({
  className = "h-24 w-24",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Playful lime squiggle */}
      <path
        d="M14 82C26 68 32 94 48 84C60 76 62 96 78 90C90 86 98 94 106 86"
        stroke="#4ADE80"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tilted sketchy receipt */}
      <g transform="rotate(-7 60 56)">
        <path
          d="M32 22L86 22L86 92L79 87L72 92L65 87L58 92L51 87L44 92L37 87L32 92Z"
          fill="#FFFFFF"
          stroke="#18181B"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line
          x1="42"
          y1="36"
          x2="76"
          y2="36"
          stroke="#18181B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="42"
          y1="46"
          x2="66"
          y2="46"
          stroke="#94A3B8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="42"
          y1="54"
          x2="72"
          y2="54"
          stroke="#94A3B8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="42"
          y1="62"
          x2="60"
          y2="62"
          stroke="#94A3B8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect
          x="42"
          y="70"
          width="34"
          height="9"
          rx="2"
          fill="#E0F2FE"
          stroke="#18181B"
          strokeWidth="1.8"
        />
      </g>
      {/* Sparkle */}
      <path
        d="M96 26L98.5 31.5L104 34L98.5 36.5L96 42L93.5 36.5L88 34L93.5 31.5L96 26Z"
        fill="#A3E635"
        stroke="#18181B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FloatingReceiptLeft({
  className = "w-64 h-72",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 260 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Neon green looping signature squiggle */}
      <path
        d="M-10 218C18 175 42 155 46 188C50 220 12 248 26 254C44 262 84 176 102 184C116 190 78 258 96 262C118 266 156 158 182 164C204 170 156 232 178 236C202 240 232 198 242 214C250 228 214 258 174 264C116 272 42 268 -14 256"
        stroke="#22FF00"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Tilted sketchy receipt */}
      <g transform="translate(8, 12) rotate(-36 88 98)">
        <path
          d="M36 16H140V196L131 189L122 196L113 189L104 196L95 189L86 196L77 189L68 196L59 189L50 196L41 189L36 196V16Z"
          fill="#FFFFFF"
          stroke="#111827"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Header badge */}
        <rect
          x="48"
          y="28"
          width="32"
          height="14"
          rx="2"
          fill="#111827"
        />
        <circle cx="64" cy="35" r="4" fill="#FFFFFF" />
        {/* Receipt lines */}
        <path
          d="M48 54H116M48 63H102M48 72H94"
          stroke="#111827"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Barcode */}
        <g stroke="#111827" strokeLinecap="butt">
          <line x1="50" y1="84" x2="50" y2="108" strokeWidth="3" />
          <line x1="56" y1="84" x2="56" y2="108" strokeWidth="1.5" />
          <line x1="61" y1="84" x2="61" y2="108" strokeWidth="4" />
          <line x1="68" y1="84" x2="68" y2="108" strokeWidth="2" />
          <line x1="74" y1="84" x2="74" y2="108" strokeWidth="3.5" />
          <line x1="81" y1="84" x2="81" y2="108" strokeWidth="1.5" />
          <line x1="87" y1="84" x2="87" y2="108" strokeWidth="3" />
          <line x1="94" y1="84" x2="94" y2="108" strokeWidth="2" />
          <line x1="100" y1="84" x2="100" y2="108" strokeWidth="4" />
          <line x1="107" y1="84" x2="107" y2="108" strokeWidth="1.5" />
          <line x1="113" y1="84" x2="113" y2="108" strokeWidth="3" />
          <line x1="120" y1="84" x2="120" y2="108" strokeWidth="2" />
          <line x1="126" y1="84" x2="126" y2="108" strokeWidth="3" />
        </g>
        {/* Dotted item rows */}
        <path
          d="M48 124H88M104 124H126M48 135H94M108 135H126M48 146H80M102 146H126"
          stroke="#111827"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        {/* Total */}
        <path
          d="M48 164H76M98 164H126M48 175H90"
          stroke="#111827"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function FloatingReceiptRight({
  className = "w-64 h-80",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 260 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Lime-yellow flowing squiggle */}
      <path
        d="M170 -10C205 24 252 42 222 68C190 96 154 78 192 108C228 136 276 152 248 205C220 256 196 272 258 296"
        stroke="#C4EA1A"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Folded sketchy receipt */}
      <g transform="translate(22, 74)">
        {/* Back/Upper folded half */}
        <path
          d="M132 70L188 18L232 62L176 122L132 70Z"
          fill="#FFFFFF"
          stroke="#111827"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Fold flap */}
        <path
          d="M188 18L216 14L232 62"
          fill="#F8FAFC"
          stroke="#111827"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Circular stamp */}
        <circle
          cx="188"
          cy="56"
          r="15"
          stroke="#111827"
          strokeWidth="2.2"
        />
        <path
          d="M150 72L192 110M142 82L178 114"
          stroke="#111827"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="3 4"
        />

        {/* Fold crease triangle */}
        <path
          d="M110 92L176 122L132 138L110 92Z"
          fill="#F1F5F9"
          stroke="#111827"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Front/Lower folded half */}
        <path
          d="M20 144L68 88L142 124L92 194L20 144Z"
          fill="#FFFFFF"
          stroke="#111827"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Scribbled lines & dots */}
        <path
          d="M66 104L126 132M58 114L118 142M50 124L110 152"
          stroke="#111827"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="2 5"
        />
        <path
          d="M40 136L62 146M34 146L52 154"
          stroke="#111827"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M36 158L82 180M74 162L92 170"
          stroke="#111827"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
