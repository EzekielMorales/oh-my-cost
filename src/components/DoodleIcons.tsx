"use client";

interface IconProps {
  className?: string;
}

/** Green hand-drawn stack of banknotes & coins */
export function DoodleMoneyStackIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Coins */}
      <ellipse
        cx="16"
        cy="12"
        rx="5.5"
        ry="2.6"
        stroke="#22C55E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M10.5 12V16C10.5 17.5 13 18.6 16 18.6C19 18.6 21.5 17.5 21.5 16V12"
        stroke="#22C55E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <ellipse
        cx="30"
        cy="10"
        rx="5"
        ry="2.4"
        stroke="#22C55E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M25 10V15C25 16.4 27.2 17.4 30 17.4C32.8 17.4 35 16.4 35 15V10"
        stroke="#22C55E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Top banknote */}
      <path
        d="M7 26.5L27 19.5L41 28L21 36L7 26.5Z"
        fill="#DCFCE7"
        stroke="#22C55E"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower stacked bill lines */}
      <path
        d="M8.5 31L21 39.5L40 31.8"
        stroke="#22C55E"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 35.5L21 43L38.5 36"
        stroke="#22C55E"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Currency mark */}
      <path
        d="M22.5 25.5C24 24.8 25.5 25.6 25 26.8C24.5 27.8 22.8 27.8 23.2 29C23.6 30 25.5 29.8 26.5 28.8"
        stroke="#16A34A"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Cobalt blue hand-drawn curled receipt */
export function DoodleReceiptIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M15 9L19 12L24 8.5L29 12L34 9V34C34 38.5 30 41 25 41H14C10.5 41 8.5 38.5 8.5 35.5V31.5L12 34L15 31.5L18.5 34L22 31.5V36"
        fill="#EEF2FF"
        stroke="#3B5BDB"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 9V31.5"
        stroke="#3B5BDB"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Lines */}
      <path
        d="M19 16.5H24.5M19 20.5H23"
        stroke="#3B5BDB"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Baht / Dollar sign */}
      <path
        d="M28.5 16.5V29M26 19.5C26 18 31 18 31 20C31 22 26 22 26 24.5C26 26.8 31 26.8 31 24.8"
        stroke="#3B5BDB"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Orange hand-drawn open filing cabinet / drawer */
export function DoodleDrawerIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cabinet body */}
      <path
        d="M14 13L26 8L37 12.5V35.5L26 41L14 36V13Z"
        fill="#FFF7ED"
        stroke="#F97316"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 8V41M14 13L26 17.5L37 12.5"
        stroke="#F97316"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Open lower drawer */}
      <path
        d="M10 29L20 33.5V41L10 36.5V29Z"
        fill="#FFEDD5"
        stroke="#F97316"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 29L16 26L25 30.5L20 33.5"
        stroke="#F97316"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Folder sticking out */}
      <path
        d="M15 27.5V23.5L21 26V29"
        stroke="#EA580C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Drawer handles */}
      <path
        d="M18.5 18.5L21.5 19.8M18.5 24.5L21.5 25.8M13.5 34.8L16.5 36.2"
        stroke="#F97316"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Cobalt blue hand-drawn bank / office building */
export function DoodleBankBuildingIcon({
  className = "h-6 w-6",
}: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Main tall building */}
      <path
        d="M10 40V10L26 9.5V40"
        fill="#EEF2FF"
        stroke="#3B5BDB"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Side wing */}
      <path
        d="M26 21L37 21.5V40"
        fill="#E0E7FF"
        stroke="#3B5BDB"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Ground line */}
      <path
        d="M6.5 40H41.5"
        stroke="#3B5BDB"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Windows */}
      <rect
        x="13.5"
        y="14"
        width="3.5"
        height="4"
        stroke="#3B5BDB"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="19.5"
        y="14"
        width="3.5"
        height="4"
        stroke="#3B5BDB"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="13.5"
        y="21"
        width="3.5"
        height="4"
        stroke="#3B5BDB"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="19.5"
        y="21"
        width="3.5"
        height="4"
        stroke="#3B5BDB"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="29.5"
        y="25.5"
        width="3.5"
        height="4"
        stroke="#3B5BDB"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="29.5"
        y="32"
        width="3.5"
        height="4"
        stroke="#3B5BDB"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Door */}
      <path
        d="M15.5 40V32.5H20.5V40"
        stroke="#3B5BDB"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Orange hand-drawn flying stacked papers */
export function DoodleFlyingPapersIcon({
  className = "h-7 w-7",
}: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back sheet */}
      <path
        d="M20 26L33 19L41 33L28 40L20 26Z"
        fill="#FFF7ED"
        stroke="#F97316"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Middle sheet */}
      <path
        d="M11 22L24 14L33 29L20 37L11 22Z"
        fill="#FFEDD5"
        stroke="#F97316"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Top flying sheet */}
      <path
        d="M19 9L33 11L30 27L16 25L19 9Z"
        fill="#FFFFFF"
        stroke="#F97316"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Lines on top sheet */}
      <path
        d="M21 14L29 15.2M20.5 18L28.5 19.2M20 22L26 23"
        stroke="#F97316"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Motion swoosh */}
      <path
        d="M9 13C11 10.5 13.5 9.5 16 9.5M7 18C8.5 16.5 10.5 15.8 12.5 15.8"
        stroke="#FB923C"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Green hand-drawn clock */
export function DoodleClockIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="16.5"
        fill="#F0FDF4"
        stroke="#22C55E"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Tick marks */}
      <path
        d="M24 10.5V13M24 35V37.5M10.5 24H13M35 24H37.5M14.5 14.5L16.3 16.3M31.7 31.7L33.5 33.5M33.5 14.5L31.7 16.3M16.3 31.7L14.5 33.5"
        stroke="#4ADE80"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Clock hands */}
      <path
        d="M24 14.5V24.5L30.5 30"
        stroke="#16A34A"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
