import React from "react";

interface StudioVaseSvgProps {
  variant?: "source" | "generated";
  className?: string;
}

/** Fresh geometric ceramic vase still life used inside App Builder & Generative Fill/Compositor. */
export function StudioVaseSvg({ variant = "source", className = "" }: StudioVaseSvgProps) {
  const sky = variant === "source" ? "#cdbfa6" : "#c4b2a4";
  const sun = variant === "source" ? "#ecdcb8" : "#f2cfba";
  const table = variant === "source" ? "#b3a58c" : "#a89882";
  const plinth = variant === "source" ? "#9c8e76" : "#8f806b";

  return (
    <svg
      viewBox="0 0 160 100"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <rect width="160" height="100" fill={sky} />
      <circle cx="118" cy="30" r="16" fill={sun} />
      <rect x="0" y="74" width="160" height="26" fill={table} />
      <rect x="44" y="64" width="72" height="14" fill={plinth} />
      <ellipse cx="80" cy="64" rx="24" ry="3.5" fill="#7d705b" opacity="0.5" />
      <path d="M70 64C58 56 58 38 70 30L70 20L90 20L90 30C102 38 102 56 90 64Z" fill="#f4f1e8" />
      <path d="M90 30C102 38 102 56 90 64L84 64C93 56 93 38 84 30Z" fill="#dfdbcf" />
      <path
        d="M78 20C76 10 70 6 64 4M82 20C84 9 92 5 98 6"
        stroke="#5c5b54"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}
