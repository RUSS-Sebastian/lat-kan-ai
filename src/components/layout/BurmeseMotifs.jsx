/**
 * Authentic, understated Myanmar cultural SVG motifs for Lat-Kan AI,
 * harmonized with the Royal Burmese Plum (#62183A), Sunlit Golden Amber (#D9822B),
 * and Soft Rose Blush (#E27D86) brand theme.
 */

/** Cupped helping hands nurturing a golden-tipped rose sprout (matching the brand mark) */
export function JasmineEmblem({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Golden top bud */}
      <path
        d="M18 5.5c2 2.4 2 5.4 0 7.8-2-2.4-2-5.4 0-7.8Z"
        fill="#D9822B"
      />
      {/* Left & right rose leaves */}
      <path
        d="M18 19.5c-4.5-.5-7.2-3.2-7.5-7.2 4 .3 6.8 3 7.5 7.2Z"
        fill="#E27D86"
      />
      <path
        d="M18 19.5c4.5-.5 7.2-3.2 7.5-7.2-4 .3-6.8 3-7.5 7.2Z"
        fill="#E27D86"
      />
      {/* Left & right gentle cupped hands */}
      <path
        d="M6.5 16.5c-.6 5 1.8 9.2 6.8 11.4 1.3.6 2.7 1.1 3.7 2.1"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29.5 16.5c.6 5-1.8 9.2-6.8 11.4-1.3.6-2.7 1.1-3.7 2.1"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Traditional Myanmar Acheik (အချိတ်) interlocking wave ribbon */
export function AcheikWaveBorder({ className = 'w-full h-3', color = '#E27D86' }) {
  return (
    <svg
      viewBox="0 0 360 18"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0 12 C15 2, 30 2, 45 12 C60 22, 75 2, 90 12 C105 22, 120 2, 135 12 C150 22, 165 2, 180 12 C195 22, 210 2, 225 12 C240 22, 255 2, 270 12 C285 22, 300 2, 315 12 C330 22, 345 2, 360 12"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M0 16 C15 6, 30 6, 45 16 C60 26, 75 6, 90 16 C105 26, 120 6, 135 16 C150 26, 165 6, 180 16 C195 26, 210 6, 225 16 C240 26, 255 6, 270 16 C285 26, 300 6, 315 16 C330 26, 345 6, 360 16"
        stroke="#D9822B"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

/** Soft translucent golden-amber Bagan/Shwedagon Pagoda silhouette for Home banner */
export function PagodaSilhouette({ className = 'h-28 w-40' }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M36 120 L36 92 L41 85 L44 74 L46 60 L48 74 L51 85 L56 92 L56 120 Z"
        fill="url(#pagodaAmber)"
        opacity="0.32"
      />
      <path
        d="M84 120 L84 94 L92 86 L97 72 L102 52 L105 28 L107 14 L109 28 L112 52 L117 72 L122 86 L130 94 L130 120 Z"
        fill="url(#pagodaAmber)"
        opacity="0.48"
      />
      <path
        d="M142 120 L142 96 L147 89 L151 78 L153 66 L155 78 L159 89 L164 96 L164 120 Z"
        fill="url(#pagodaAmber)"
        opacity="0.3"
      />
      <path
        d="M0 116 Q50 104 105 110 T180 108 L180 120 L0 120 Z"
        fill="url(#pagodaAmber)"
        opacity="0.22"
      />
      <defs>
        <linearGradient id="pagodaAmber" x1="107" y1="14" x2="107" y2="120" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5C07A" />
          <stop offset="1" stopColor="#E27D86" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  );
}
