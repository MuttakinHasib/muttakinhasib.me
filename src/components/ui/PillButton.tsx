"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Magnetic } from "@/components/motion/Magnetic";

type PillVariant = "primary" | "secondary" | "dark-surface";

interface BaseProps {
  children: React.ReactNode;
  variant?: PillVariant;
  magnetic?: boolean;
  className?: string;
  tabIndex?: number;
  "aria-hidden"?: boolean;
  "data-x"?: string;
  "data-note"?: string;
  "data-loupe-target"?: string;
}

type LinkPillProps = BaseProps & {
  href: string;
  external?: boolean;
  onClick?: () => void;
  type?: never;
  disabled?: never;
};

type ButtonPillProps = BaseProps & {
  href?: never;
  external?: never;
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
    tabIndex,
    "aria-hidden": ariaHidden,
    "data-x": dataX,
    "data-note": dataNote,
    "data-loupe-target": dataLoupeTarget,
  } = props;

  const btnRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null);
  const glowRef = useRef<HTMLSpanElement | null>(null);
  const glowRafRef = useRef(0);
  const glowPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (glowRafRef.current) cancelAnimationFrame(glowRafRef.current);
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !btnRef.current || !glowRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    glowPosRef.current.x = e.clientX - rect.left;
    glowPosRef.current.y = e.clientY - rect.top;
    if (glowRafRef.current) return;
    glowRafRef.current = requestAnimationFrame(() => {
      glowRafRef.current = 0;
      if (!glowRef.current) return;
      const { x, y } = glowPosRef.current;
      glowRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  };

  const isMailto = typeof props.href === "string" && props.href.startsWith("mailto:");
  const opensNewTab = typeof props.href === "string" && Boolean(props.external) && !isMailto;

  const inner = (
    <>
      <span ref={glowRef} className="btn-glow" aria-hidden="true" />
      <span className="relative z-[1] whitespace-nowrap">
        {children}
        {opensNewTab && <span className="sr-only"> (opens in new tab)</span>}
      </span>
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

  let el: React.ReactElement;
  if (typeof props.href === "string" && (props.external || isMailto)) {
    el = (
      <a
        ref={btnRef as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        target={opensNewTab ? "_blank" : undefined}
        rel={opensNewTab ? "noopener noreferrer" : undefined}
        onClick={props.onClick}
        onPointerMove={onPointerMove}
        tabIndex={tabIndex}
        aria-hidden={ariaHidden}
        data-x={dataX}
        data-note={dataNote}
        data-loupe-target={dataLoupeTarget}
        className={`${VARIANT_CLASS[variant]} ${className}`}
      >
        {inner}
      </a>
    );
  } else if (typeof props.href === "string") {
    el = (
      <Link
        ref={btnRef as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        onClick={props.onClick}
        onPointerMove={onPointerMove}
        tabIndex={tabIndex}
        aria-hidden={ariaHidden}
        data-x={dataX}
        data-note={dataNote}
        data-loupe-target={dataLoupeTarget}
        className={`${VARIANT_CLASS[variant]} ${className}`}
      >
        {inner}
      </Link>
    );
  } else {
    el = (
      <button
        ref={btnRef as React.RefObject<HTMLButtonElement>}
        type={props.type ?? "button"}
        disabled={props.disabled}
        onClick={props.onClick}
        onPointerMove={onPointerMove}
        tabIndex={tabIndex}
        aria-hidden={ariaHidden}
        data-x={dataX}
        data-note={dataNote}
        data-loupe-target={dataLoupeTarget}
        className={`${VARIANT_CLASS[variant]} disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        {inner}
      </button>
    );
  }

  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
