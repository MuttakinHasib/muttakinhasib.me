"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Magnetic } from "@/components/motion/Magnetic";

type PillVariant = "primary" | "secondary" | "dark-surface";

interface BaseProps {
  children: React.ReactNode;
  variant?: PillVariant;
  magnetic?: boolean;
  className?: string;
  "data-x"?: string;
  "data-note"?: string;
  "data-loupe-target"?: string;
}

type LinkPillProps = BaseProps & {
  href: string;
  onClick?: () => void;
  type?: never;
  disabled?: never;
};

type ButtonPillProps = BaseProps & {
  href?: never;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

export type PillButtonProps = LinkPillProps | ButtonPillProps;

const VARIANT_CLASS: Record<PillVariant, string> = {
  primary: "btn btn-primary",
  secondary: "btn btn-secondary",
  "dark-surface": "btn btn-dark-surface",
};

const DOT_CLASS: Record<PillVariant, string> = {
  primary: "bg-[var(--accent)] text-white",
  secondary: "bg-[var(--paper-2)] text-[var(--ink)]",
  "dark-surface": "bg-[var(--accent)] text-white",
};

export function PillButton(props: PillButtonProps) {
  const {
    children,
    variant = "primary",
    magnetic = true,
    className = "",
    "data-x": dataX,
    "data-note": dataNote,
    "data-loupe-target": dataLoupeTarget,
  } = props;

  const btnRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    btnRef.current.style.setProperty("--mx", `${x.toFixed(1)}px`);
    btnRef.current.style.setProperty("--my", `${y.toFixed(1)}px`);
  };

  const inner = (
    <>
      <span className="btn-glow" aria-hidden="true" />
      <span className="relative z-[1] whitespace-nowrap">{children}</span>
      <span className={`btn-dot ${DOT_CLASS[variant]}`} aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path
            d="M3.5 10.5L10.5 3.5M10.5 3.5H4.5M10.5 3.5V9.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  );

  const el =
    typeof props.href === "string" ? (
      <Link
        ref={btnRef as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        onClick={props.onClick}
        onPointerMove={onPointerMove}
        data-x={dataX}
        data-note={dataNote}
        data-loupe-target={dataLoupeTarget}
        className={`${VARIANT_CLASS[variant]} ${className}`}
      >
        {inner}
      </Link>
    ) : (
      <button
        ref={btnRef as React.RefObject<HTMLButtonElement>}
        type={props.type ?? "button"}
        disabled={props.disabled}
        onClick={props.onClick}
        onPointerMove={onPointerMove}
        data-x={dataX}
        data-note={dataNote}
        data-loupe-target={dataLoupeTarget}
        className={`${VARIANT_CLASS[variant]} disabled:opacity-60 ${className}`}
      >
        {inner}
      </button>
    );

  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
