"use client";

function SketchBanknote({
  className = "w-28 h-20",
  accent = "#4ADE80",
}: {
  className?: string;
  accent?: string;
}) {
  return (
    <svg
      viewBox="0 0 140 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Wavy sketchy banknote */}
      <path
        d="M12 24C42 12 88 26 124 14L130 62C94 74 48 60 16 72L12 24Z"
        fill="#FFFFFF"
        stroke="#111827"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner sketchy frame */}
      <path
        d="M22 30C48 20 84 32 114 22L118 55C88 65 52 53 26 63L22 30Z"
        fill={accent}
        fillOpacity="0.28"
        stroke="#111827"
        strokeWidth="2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      {/* Center circle + Baht mark */}
      <circle
        cx="71"
        cy="43"
        r="12"
        fill="#FFFFFF"
        stroke="#111827"
        strokeWidth="2.4"
      />
      <path
        d="M71 34V52M67.5 38.5H72.5C74.2 38.5 75.2 39.5 75.2 40.8C75.2 42.1 74.2 43 72.5 43H67.5M67.5 43H73C74.8 43 75.8 44 75.8 45.5C75.8 47 74.8 48 73 48H67.5"
        stroke="#111827"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SketchCoin({
  className = "w-14 h-14",
  accent = "#A3E635",
}: {
  className?: string;
  accent?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse
        cx="32"
        cy="34"
        rx="22"
        ry="19"
        fill={accent}
        fillOpacity="0.45"
        stroke="#111827"
        strokeWidth="2.8"
      />
      <ellipse
        cx="32"
        cy="30"
        rx="22"
        ry="19"
        fill="#FFFFFF"
        stroke="#111827"
        strokeWidth="2.8"
      />
      <ellipse
        cx="32"
        cy="30"
        rx="16"
        ry="13.5"
        stroke="#111827"
        strokeWidth="1.8"
        strokeDasharray="3 3"
      />
      <path
        d="M32 21V39M28.5 25.5H33.5C35 25.5 36 26.5 36 27.8C36 29 35 30 33.5 30H28.5M28.5 30H34C35.5 30 36.5 31 36.5 32.3C36.5 33.6 35.5 34.5 34 34.5H28.5"
        stroke="#111827"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FloatingBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Large Left Receipt */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/receipt-left.png"
        alt=""
        className="animate-float-slow absolute -bottom-2 -left-16 w-60 opacity-45 sm:-left-10 sm:w-80 sm:opacity-75 xl:left-0 xl:w-[380px] xl:opacity-90"
      />

      {/* Large Right Receipt */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/receipt-right.png"
        alt=""
        className="animate-float-slow-reverse absolute top-14 -right-14 w-60 opacity-45 sm:-right-8 sm:w-80 sm:opacity-75 xl:right-0 xl:w-[380px] xl:opacity-90"
      />

      {/* Thai 1000 Banknote Sketch - Top Left */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/thai-banknote.png"
        alt=""
        className="animate-float-slow-reverse absolute top-16 left-3 w-28 -rotate-12 opacity-40 sm:left-8 sm:w-36 sm:opacity-70 xl:left-14 xl:w-44 xl:opacity-85"
      />

      {/* Sketchy Coin - Upper Left (spaced away from banknote) */}
      <div className="animate-float-slow absolute top-32 left-40 hidden rotate-12 opacity-65 lg:block xl:left-64">
        <SketchCoin className="h-12 w-12 sm:h-14 sm:w-14" accent="#A3E635" />
      </div>

      {/* Sketchy Banknote - Mid Left (spaced between top banknote and bottom receipt) */}
      <div className="animate-float-slow absolute top-[46%] left-4 hidden -rotate-6 opacity-60 md:block xl:left-12 xl:opacity-80">
        <SketchBanknote className="h-20 w-32" accent="#4ADE80" />
      </div>

      {/* Sketchy Banknote - Mid Right (below right receipt, above bottom banknote) */}
      <div className="animate-float-slow-reverse absolute top-[56%] right-4 hidden rotate-6 opacity-60 md:block xl:right-14 xl:opacity-80">
        <SketchBanknote className="h-20 w-32" accent="#7DD3FC" />
      </div>

      {/* Thai 1000 Banknote Sketch - Bottom Right */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/thai-banknote.png"
        alt=""
        className="animate-float-slow absolute right-3 bottom-6 w-28 rotate-12 opacity-40 sm:right-8 sm:w-36 sm:opacity-70 xl:right-14 xl:w-44 xl:opacity-85"
      />

      {/* Sketchy Coin - Bottom Right-Center (spaced to the left of bottom banknote) */}
      <div className="animate-float-slow-reverse absolute right-48 bottom-14 hidden -rotate-12 opacity-65 lg:block xl:right-64">
        <SketchCoin className="h-12 w-12 sm:h-14 sm:w-14" accent="#4ADE80" />
      </div>
    </div>
  );
}
