"use client";

import React, { useId } from "react";

/** Crisp Kindred woven-heart brand mark (infinite Retina vector). */
export function KindredMark({
  className = "",
  size = 44,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 52C32 52 11 39.5 11 23.5C11 16.6 16.4 11.5 22.8 11.5C27.1 11.5 30.6 13.8 32 17.1C33.4 13.8 36.9 11.5 41.2 11.5C47.6 11.5 53 16.6 53 23.5C53 39.5 32 52 32 52Z"
        stroke="#c96b3b"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23 23.5L32 32.5L41 23.5"
        stroke="#c96b3b"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 32.5L32 38.5L38 32.5"
        stroke="#c96b3b"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Studio-lit heather-oatmeal cotton t-shirt flat-lay SVG. */
export function KindredTeeArt({
  inpainted = false,
  className = "",
}: {
  inpainted?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 320"
      className={className}
      role="img"
      aria-label="Kindred oatmeal cotton t-shirt studio mockup"
    >
      <defs>
        <radialGradient id="tee-studio-bg" cx="35%" cy="22%" r="85%">
          <stop offset="0%" stopColor="#f3efe7" />
          <stop offset="55%" stopColor="#e5dfd3" />
          <stop offset="100%" stopColor="#d2c9b8" />
        </radialGradient>
        <linearGradient id="tee-fabric-grad" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#ece7dc" />
          <stop offset="48%" stopColor="#ddd5c7" />
          <stop offset="100%" stopColor="#c7beac" />
        </linearGradient>
        <pattern id="tee-weave" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 2h4M2 0v4" stroke="#8a7f6d" strokeWidth="0.35" opacity="0.12" />
        </pattern>
        <filter id="tee-drop" x="-12%" y="-12%" width="124%" height="130%">
          <feDropShadow dx="0" dy="12" stdDeviation="11" floodColor="#1c1917" floodOpacity="0.18" />
        </filter>
      </defs>

      <rect width="400" height="320" fill="url(#tee-studio-bg)" />

      {/* Diagonal soft window light */}
      <polygon points="0,0 210,0 110,320 0,320" fill="#ffffff" opacity="0.26" />

      {/* T-Shirt silhouette with weave texture */}
      <g filter="url(#tee-drop)">
        <path
          d="M150 40 C164 56 236 56 250 40 L294 56 L336 112 L297 141 L274 114 L274 284 L126 284 L126 114 L103 141 L64 112 L106 56 Z"
          fill="url(#tee-fabric-grad)"
          stroke="#beb4a1"
          strokeWidth="1.1"
        />
        <path
          d="M150 40 C164 56 236 56 250 40 L294 56 L336 112 L297 141 L274 114 L274 284 L126 284 L126 114 L103 141 L64 112 L106 56 Z"
          fill="url(#tee-weave)"
        />
        {/* Inner neck shadow */}
        <path
          d="M156 43 C172 60 228 60 244 43 C232 50 168 50 156 43 Z"
          fill="#afa491"
          opacity="0.55"
        />
        {/* Collar rib */}
        <path
          d="M151 42 C167 65 233 65 249 42"
          fill="none"
          stroke="#b8ad99"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Sleeve hem stitch */}
        <path d="M74 116 L102 135" stroke="#b5aa96" strokeWidth="1" strokeDasharray="2 2" />
        <path d="M326 116 L298 135" stroke="#b5aa96" strokeWidth="1" strokeDasharray="2 2" />
        {/* Bottom hem stitch */}
        <path d="M128 274 H272" stroke="#b5aa96" strokeWidth="1" strokeDasharray="2.5 2" opacity="0.8" />
        {/* Soft natural drape folds */}
        <path d="M148 162 Q155 220 144 278" fill="none" stroke="#b9ae9a" strokeWidth="1.8" opacity="0.45" />
        <path d="M254 170 Q248 224 258 278" fill="none" stroke="#b9ae9a" strokeWidth="1.8" opacity="0.45" />
      </g>

      {/* Kindred Chest Print */}
      <g transform="translate(174, 95) scale(0.82)">
        <path
          d="M32 52C32 52 11 39.5 11 23.5C11 16.6 16.4 11.5 22.8 11.5C27.1 11.5 30.6 13.8 32 17.1C33.4 13.8 36.9 11.5 41.2 11.5C47.6 11.5 53 16.6 53 23.5C53 39.5 32 52 32 52Z"
          stroke="#c96b3b"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 23.5L32 32.5L41 23.5M26 32.5L32 38.5L38 32.5"
          stroke="#c96b3b"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <text
        x="200"
        y="163"
        textAnchor="middle"
        fill="#332e2a"
        fontSize="19"
        fontWeight="600"
        letterSpacing="3.4"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        KINDRED
      </text>
      <text
        x="200"
        y="176"
        textAnchor="middle"
        fill="#665e56"
        fontSize="6.5"
        fontWeight="500"
        letterSpacing="1.8"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        ARTISAN GOODS &amp; LIFESTYLE
      </text>

      {/* Inpainted woven hem label + botanical eucalyptus sprig */}
      {inpainted && (
        <g>
          <rect x="234" y="248" width="29" height="14" rx="2" fill="#272320" />
          <text
            x="248.5"
            y="257.5"
            textAnchor="middle"
            fill="#ebe4d8"
            fontSize="5.4"
            fontFamily="ui-monospace, monospace"
            letterSpacing="0.8"
          >
            EST.26
          </text>
          <g opacity="0.92">
            <path
              d="M308 296 C326 262 348 236 378 216"
              stroke="#526549"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
            />
            <ellipse cx="334" cy="252" rx="12" ry="5.2" transform="rotate(-36 334 252)" fill="#667b5b" />
            <ellipse cx="352" cy="244" rx="10.5" ry="4.6" transform="rotate(18 352 244)" fill="#788e6c" />
            <ellipse cx="364" cy="226" rx="9.5" ry="4.2" transform="rotate(-24 364 226)" fill="#667b5b" />
          </g>
        </g>
      )}
    </svg>
  );
}

/** Studio embroidered warm-sand 6-panel cap SVG. */
export function KindredCapArt({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 240"
      className={className}
      role="img"
      aria-label="Kindred embroidered warm sand cap"
    >
      <defs>
        <linearGradient id="cap-dome-grad" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#d8c3a3" />
          <stop offset="58%" stopColor="#c1a681" />
          <stop offset="100%" stopColor="#9c815e" />
        </linearGradient>
        <linearGradient id="cap-brim-grad" x1="0" y1="0" x2="1" y2="0.45">
          <stop offset="0%" stopColor="#bd9f7a" />
          <stop offset="100%" stopColor="#8c7150" />
        </linearGradient>
        <pattern id="cap-twill" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5L5 0" stroke="#6e573b" strokeWidth="0.45" opacity="0.14" />
        </pattern>
      </defs>

      {/* Soft grounded studio shadow */}
      <ellipse cx="164" cy="205" rx="114" ry="15" fill="#18181b" opacity="0.24" />

      {/* Top button */}
      <ellipse cx="182" cy="46" rx="10" ry="5" fill="#b49873" />

      {/* Cap crown */}
      <path
        d="M92 152 C92 78 134 46 184 46 C236 46 270 86 270 154 C270 170 258 182 242 184 L112 184 Z"
        fill="url(#cap-dome-grad)"
        stroke="#8b7251"
        strokeWidth="1.2"
      />
      <path
        d="M92 152 C92 78 134 46 184 46 C236 46 270 86 270 154 C270 170 258 182 242 184 L112 184 Z"
        fill="url(#cap-twill)"
      />

      {/* Panel seam lines */}
      <path
        d="M182 48 C176 92 174 134 176 178"
        fill="none"
        stroke="#977d5a"
        strokeWidth="1.2"
        strokeDasharray="2 2"
        opacity="0.72"
      />
      <path
        d="M182 48 C218 76 238 118 242 176"
        fill="none"
        stroke="#977d5a"
        strokeWidth="1.2"
        strokeDasharray="2 2"
        opacity="0.55"
      />

      {/* Stitched eyelets */}
      <circle cx="144" cy="76" r="3" fill="none" stroke="#8b704d" strokeWidth="1.4" />
      <circle cx="216" cy="76" r="3" fill="none" stroke="#8b704d" strokeWidth="1.4" />

      {/* Curved brim */}
      <path
        d="M94 148 C62 162 42 182 46 194 C52 206 104 206 168 192 C202 184 226 172 224 164 C194 150 134 138 94 148 Z"
        fill="url(#cap-brim-grad)"
        stroke="#7e6546"
        strokeWidth="1.2"
      />
      <path
        d="M58 188 C94 196 150 190 206 172"
        fill="none"
        stroke="#dcc8ab"
        strokeWidth="0.9"
        strokeDasharray="2.5 2.5"
        opacity="0.68"
      />

      {/* Embroidered Kindred mark on crown */}
      <g transform="translate(132, 78) scale(0.56)">
        <path
          d="M32 52C32 52 11 39.5 11 23.5C11 16.6 16.4 11.5 22.8 11.5C27.1 11.5 30.6 13.8 32 17.1C33.4 13.8 36.9 11.5 41.2 11.5C47.6 11.5 53 16.6 53 23.5C53 39.5 32 52 32 52Z"
          stroke="#b85729"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 23.5L32 32.5L41 23.5M26 32.5L32 38.5L38 32.5"
          stroke="#b85729"
          strokeWidth="4.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <text
        x="150"
        y="128"
        textAnchor="middle"
        fill="#26221f"
        fontSize="16"
        fontWeight="700"
        letterSpacing="2.4"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        KINDRED
      </text>
      <text
        x="150"
        y="138"
        textAnchor="middle"
        fill="#47403a"
        fontSize="5.4"
        fontWeight="600"
        letterSpacing="1.3"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        ARTISAN GOODS &amp; LIFESTYLE
      </text>
    </svg>
  );
}

/** Retro radio / tuner creative card SVG used inside Creative Analyzer thumbnail & Heatmap view. */
export function RetroTunerArt({
  variant = "tuner",
  showHeatmap = false,
  className = "",
}: {
  variant?: "tuner" | "airwave" | "retro";
  showHeatmap?: boolean;
  className?: string;
}) {
  const palette =
    variant === "tuner"
      ? { bg: "#ebe2d2", accent: "#c96b3b", body: "#3c322c", label: "TUNER" }
      : variant === "airwave"
        ? { bg: "#dde6ea", accent: "#3b82f6", body: "#26333d", label: "AIRWAVE" }
        : { bg: "#2b2144", accent: "#f59e0b", body: "#1d1730", label: "RETRO" };

  const uid = useId();
  const heatPrimaryId = `${uid}-heat-primary`;
  const heatTitleId = `${uid}-heat-title`;

  return (
    <svg
      viewBox="0 0 240 160"
      className={className}
      role="img"
      aria-label={`${palette.label} campaign creative`}
    >
      <defs>
        <radialGradient id={heatPrimaryId} cx="50%" cy="54%" r="36%">
          <stop offset="0%" stopColor="#ff3b30" stopOpacity="0.78" />
          <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={heatTitleId} cx="50%" cy="22%" r="28%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="160" fill={palette.bg} />
      <text
        x="120"
        y="36"
        textAnchor="middle"
        fill={variant === "retro" ? "#f4f4f5" : "#1c1917"}
        fontSize="22"
        fontWeight="800"
        letterSpacing="3"
        fontFamily="system-ui, sans-serif"
      >
        {palette.label}
      </text>
      {/* Radio chassis */}
      <rect x="46" y="54" width="148" height="82" rx="12" fill={palette.body} />
      <rect x="58" y="66" width="84" height="58" rx="6" fill="#18181b" />
      {/* Speaker grille lines */}
      {[74, 82, 90, 98, 106, 114].map((y) => (
        <line
          key={y}
          x1="66"
          y1={y}
          x2="134"
          y2={y}
          stroke="#52525b"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      {/* Tuning dial + knob */}
      <circle cx="168" cy="84" r="14" fill={palette.accent} />
      <circle cx="168" cy="84" r="5" fill="#18181b" />
      <rect x="154" y="108" width="28" height="10" rx="5" fill="#52525b" />

      {showHeatmap && (
        <g>
          <rect width="240" height="160" fill="#09090b" opacity="0.28" />
          <circle cx="120" cy="92" r="68" fill={`url(#${heatPrimaryId})`} />
          <ellipse cx="120" cy="34" rx="64" ry="26" fill={`url(#${heatTitleId})`} />
          {/* AOI bounding box */}
          <rect
            x="44"
            y="52"
            width="152"
            height="86"
            rx="8"
            fill="none"
            stroke="#91D292"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <rect x="44" y="40" width="66" height="12" rx="3" fill="#141417" />
          <text
            x="77"
            y="48.5"
            textAnchor="middle"
            fill="#91D292"
            fontSize="7"
            fontFamily="ui-monospace, monospace"
          >
            PRODUCT · 54%
          </text>
        </g>
      )}
    </svg>
  );
}
