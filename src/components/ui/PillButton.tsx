"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Magnetic } from "@/components/motion/Magnetic";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

type PillVariant = "primary" | "secondary" | "dark-surface";

interface BaseProps {
  children: React.ReactNode;
  variant?: PillVariant;
  magnetic?: boolean;
  className?: string;
  tabIndex?: number;
  "aria-label"?: string;
  "aria-busy"?: boolean;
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
    magnetic = false,
    className = "",
    tabIndex,
    "aria-label": ariaLabel,
    "aria-busy": ariaBusy,
    "aria-hidden": ariaHidden,
    "data-x": dataX = "Button",
    "data-note": dataNote,
    "data-loupe-target": dataLoupeTarget,
  } = props;

  const { prefersReducedMotion } = usePortfolio();
  const isDisabled = typeof props.href !== "string" && Boolean(props.disabled);

  const btnRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null);
  const glowRef = useRef<HTMLSpanElement | null>(null);
  const glowRafRef = useRef(0);
  const glowPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (glowRafRef.current) cancelAnimationFrame(glowRafRef.current);
    };
  }, []);

  const updateGlow = (e: React.PointerEvent) => {
    if (
      e.pointerType !== "mouse" ||
      prefersReducedMotion ||
      isDisabled ||
      !btnRef.current ||
      !glowRef.current
    ) {
      return;
    }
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
        <ArrowUpRightIcon size={13} />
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
        onPointerEnter={updateGlow}
        onPointerMove={updateGlow}
        tabIndex={tabIndex}
        aria-label={ariaLabel}
        aria-hidden={ariaHidden}
        data-x={dataX || undefined}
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
        onPointerEnter={updateGlow}
        onPointerMove={updateGlow}
        tabIndex={tabIndex}
        aria-label={ariaLabel}
        aria-hidden={ariaHidden}
        data-x={dataX || undefined}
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
        onPointerEnter={updateGlow}
        onPointerMove={updateGlow}
        tabIndex={tabIndex}
        aria-label={ariaLabel}
        aria-busy={ariaBusy}
        aria-hidden={ariaHidden}
        data-x={dataX || undefined}
        data-note={dataNote}
        data-loupe-target={dataLoupeTarget}
        className={`${VARIANT_CLASS[variant]} disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        {inner}
      </button>
    );
  }

  return magnetic ? <Magnetic disabled={isDisabled}>{el}</Magnetic> : el;
}
