import React from "react";

export interface WishItMarkProps {
  size?: number;
  fullBleed?: boolean;
  idPrefix?: string;
  className?: string;
  title?: string;
}

/**
 * Shared WishIt emblem SVG (twin couple hearts tied with a gift bow and wishing star, zero letters).
 */
export function WishItMark({
  size = 36,
  fullBleed = false,
  idPrefix = "wishit-mark",
  className,
  title,
}: WishItMarkProps) {
  const clipId = `${idPrefix}-clip`;
  const bgId = `${idPrefix}-bg`;
  const glowLId = `${idPrefix}-glow-l`;
  const glowRId = `${idPrefix}-glow-r`;
  const limeId = `${idPrefix}-lime`;
  const lilacId = `${idPrefix}-lilac`;
  const pinkId = `${idPrefix}-pink`;

  // Maskable & Apple icons need full-bleed background and inner safe-zone scaling
  const emblemTransform = fullBleed
    ? "translate(60, 60) scale(0.76) translate(-60, -60)"
    : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={clipId}>
          <rect
            x={fullBleed ? 0 : 4}
            y={fullBleed ? 0 : 4}
            width={fullBleed ? 120 : 112}
            height={fullBleed ? 120 : 112}
            rx={fullBleed ? 0 : 30}
          />
        </clipPath>
        <linearGradient
          id={bgId}
          x1="8"
          y1="6"
          x2="112"
          y2="114"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#13141B" />
          <stop offset="55%" stopColor="#1C1928" />
          <stop offset="100%" stopColor="#271E3B" />
        </linearGradient>
        <radialGradient id={glowLId} cx="0.24" cy="0.24" r="0.55">
          <stop offset="0%" stopColor="#DCF878" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#DCF878" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glowRId} cx="0.78" cy="0.78" r="0.55">
          <stop offset="0%" stopColor="#CEB2FF" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#CEB2FF" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={limeId}
          x1="18"
          y1="36"
          x2="58"
          y2="94"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#EEFFAD" />
          <stop offset="100%" stopColor="#C5F442" />
        </linearGradient>
        <linearGradient
          id={lilacId}
          x1="62"
          y1="36"
          x2="102"
          y2="94"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#EBDFFF" />
          <stop offset="100%" stopColor="#AD80FF" />
        </linearGradient>
        <linearGradient
          id={pinkId}
          x1="34"
          y1="20"
          x2="86"
          y2="88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF8DA6" />
          <stop offset="100%" stopColor="#FF4F79" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect
          x={fullBleed ? 0 : 4}
          y={fullBleed ? 0 : 4}
          width={fullBleed ? 120 : 112}
          height={fullBleed ? 120 : 112}
          fill={`url(#${bgId})`}
        />
        <rect
          x={fullBleed ? 0 : 4}
          y={fullBleed ? 0 : 4}
          width={fullBleed ? 120 : 112}
          height={fullBleed ? 120 : 112}
          fill={`url(#${glowLId})`}
        />
        <rect
          x={fullBleed ? 0 : 4}
          y={fullBleed ? 0 : 4}
          width={fullBleed ? 120 : 112}
          height={fullBleed ? 120 : 112}
          fill={`url(#${glowRId})`}
        />
      </g>

      {!fullBleed && (
        <rect
          x="5.5"
          y="5.5"
          width="109"
          height="109"
          rx="28.5"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="2"
        />
      )}

      <g transform={emblemTransform}>
        {/* Left Heart (Acid Lime) */}
        <g transform="translate(-14, 4) rotate(-15 60 66)">
          <path
            d="M60 91 C41 78 29 65 29 51 C29 40 37 33 46 33 C52 33 57 36 60 41 C63 36 68 33 74 33 C83 33 91 40 91 51 C91 65 79 78 60 91 Z"
            fill={`url(#${limeId})`}
            stroke="#121318"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M37 49 C37 43 41 40 46 40"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>

        {/* Right Heart (Soft Lilac) */}
        <g transform="translate(14, 4) rotate(15 60 66)">
          <path
            d="M60 91 C41 78 29 65 29 51 C29 40 37 33 46 33 C52 33 57 36 60 41 C63 36 68 33 74 33 C83 33 91 40 91 51 C91 65 79 78 60 91 Z"
            fill={`url(#${lilacId})`}
            stroke="#121318"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M83 49 C83 43 79 40 74 40"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>

        {/* Center Wishing Star Crest */}
        <path
          d="M60 39 L67.2 55.8 L84 63 L67.2 70.2 L60 87 L52.8 70.2 L36 63 L52.8 55.8 Z"
          fill={`url(#${pinkId})`}
          stroke="#121318"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M60 49 L63.6 59.4 L74 63 L63.6 66.6 L60 77 L56.4 66.6 L46 63 L56.4 59.4 Z"
          fill="#FFFFFF"
        />

        {/* Gift Ribbon Bow */}
        <path
          d="M60 35 C49 17 31 19 35 31 C38 39 53 37 60 35 Z"
          fill="#FF6B8B"
          stroke="#121318"
          strokeWidth="3.6"
          strokeLinejoin="round"
        />
        <path
          d="M60 35 C71 17 89 19 85 31 C82 39 67 37 60 35 Z"
          fill="#FF6B8B"
          stroke="#121318"
          strokeWidth="3.6"
          strokeLinejoin="round"
        />
        <circle
          cx="60"
          cy="35"
          r="6.2"
          fill="#FFD166"
          stroke="#121318"
          strokeWidth="3.4"
        />

        {/* Orbiting Sparkles */}
        <path
          d="M95 19 L97 24 L102 26 L97 28 L95 33 L93 28 L88 26 L93 24 Z"
          fill="#5CE1E6"
        />
        <path
          d="M24 22 L25.6 25.8 L29.4 27.4 L25.6 29 L24 32.8 L22.4 29 L18.6 27.4 L22.4 25.8 Z"
          fill="#DCF878"
        />
        <circle cx="60" cy="100" r="2.8" fill="#CEB2FF" opacity="0.9" />
      </g>
    </svg>
  );
}
