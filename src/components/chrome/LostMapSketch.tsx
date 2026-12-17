import React from "react";

/**
 * Hand-drawn "you are lost" map for the 404 page. Every stroke draws itself in
 * sequence (see .lost-draw in globals.css); the compass needle settles afterwards.
 */
export function LostMapSketch() {
  return (
    <svg
      viewBox="0 0 520 460"
      role="img"
      aria-label="A hand-drawn map. A winding trail leads from a starting point to a red X marked nothing here, with a compass in the top-left corner."
      className="lost-sketch h-auto w-full max-w-[520px] overflow-visible text-[var(--ink)]"
    >
      {/* Paper-edge frame, slightly off-square like a torn field note */}
      <path
        className="lost-draw"
        style={{ "--i": 0 } as React.CSSProperties}
        pathLength={1}
        d="M 18 30 Q 120 20 260 26 T 502 22 Q 508 140 504 240 T 500 430 Q 360 440 250 434 T 22 438 Q 14 330 18 230 T 18 30"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Coordinate tag in top-right corner */}
      <text
        className="lost-pop"
        style={{ "--i": 1.2 } as React.CSSProperties}
        x="484"
        y="52"
        textAnchor="end"
        fontSize="11"
        letterSpacing="0.08em"
        fill="currentColor"
        fillOpacity="0.45"
        fontFamily="var(--font-ibm-plex-mono), monospace"
      >
        X:404 · Y:???
      </text>

      {/* Contour lines */}
      {[
        "M 60 378 Q 140 342 230 364 T 420 354",
        "M 96 406 Q 186 372 280 392 T 456 382",
        "M 340 94 Q 400 66 456 104 T 474 176",
        "M 364 120 Q 402 102 436 126 T 448 166",
      ].map((d, i) => (
        <path
          key={d}
          className="lost-draw"
          style={{ "--i": 1 + i * 0.4 } as React.CSSProperties}
          pathLength={1}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      ))}

      {/* Compass in top-left corner — clear of the X and label */}
      <g transform="translate(88 106)">
        <circle
          className="lost-draw"
          style={{ "--i": 1.8 } as React.CSSProperties}
          pathLength={1}
          r="28"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          transform="rotate(-90)"
        />
        <g
          className="lost-pop"
          style={{ "--i": 2.2 } as React.CSSProperties}
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeLinecap="round"
        >
          <path d="M 0 -28 V -23 M 28 0 H 23 M 0 28 V 23 M -28 0 H -23" />
        </g>
        <g className="lost-needle lost-pop" style={{ "--i": 2.4 } as React.CSSProperties}>
          <path
            d="M 0 -20 L 5 0 L 0 20 L -5 0 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M 0 -20 L 5 0 L -5 0 Z" fill="var(--accent)" />
        </g>
        <text
          className="lost-pop"
          style={{ "--i": 2.2 } as React.CSSProperties}
          x="0"
          y="-35"
          textAnchor="middle"
          fontSize="11"
          fill="currentColor"
          fillOpacity="0.8"
          fontFamily="var(--font-ibm-plex-mono), monospace"
        >
          N
        </text>
      </g>

      {/* Wandering trail */}
      <path
        className="lost-draw lost-trail"
        style={{ "--i": 2.6, "--dur": "1.6s" } as React.CSSProperties}
        pathLength={1}
        d="M 96 314 C 144 296 154 248 124 220 S 98 156 168 148 S 254 194 236 244 S 218 302 284 300 S 372 262 354 214 S 326 150 390 158 S 438 214 404 262"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Start point */}
      <g className="lost-pop" style={{ "--i": 2.6 } as React.CSSProperties}>
        <circle cx="96" cy="314" r="4.5" fill="currentColor" />
        <circle cx="96" cy="314" r="10.5" fill="none" stroke="currentColor" strokeOpacity="0.4" />
      </g>
      <text
        className="lost-pop font-hand"
        style={{ "--i": 3 } as React.CSSProperties}
        x="44"
        y="348"
        fontSize="22"
        fill="currentColor"
        fillOpacity="0.72"
        transform="rotate(-3 44 348)"
      >
        you were here
      </text>

      {/* The X */}
      <g stroke="var(--accent)" strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path
          className="lost-draw"
          style={{ "--i": 4.6, "--dur": "0.26s" } as React.CSSProperties}
          pathLength={1}
          d="M 384 242 L 426 284"
        />
        <path
          className="lost-draw"
          style={{ "--i": 4.95, "--dur": "0.26s" } as React.CSSProperties}
          pathLength={1}
          d="M 428 240 L 382 286"
        />
      </g>
      <text
        className="lost-pop font-hand"
        style={{ "--i": 5.3 } as React.CSSProperties}
        x="344"
        y="324"
        fontSize="24"
        fontWeight="600"
        fill="var(--accent)"
        transform="rotate(-4 344 324)"
      >
        nothing here
      </text>
    </svg>
  );
}
