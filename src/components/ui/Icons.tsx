import React from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Minus,
  Plus,
  X,
} from "lucide-react";

interface IconProps {
  size?: number;
  className?: string;
}

/**
 * Lucide uses a 24x24 viewBox with ~2px outer padding (vs our previous 14x14 icons).
 * Scaling by 1.2x with `absoluteStrokeWidth` matches the exact visual glyph span and
 * crisp 1.6px rendered stroke weight across all sizes.
 */
function opticalSize(size: number): number {
  return Math.round(size * 1.2);
}

const STROKE_PX = 1.6;

export function ArrowUpRightIcon({ size = 12, className = "" }: IconProps) {
  return (
    <ArrowUpRight
      size={opticalSize(size)}
      strokeWidth={STROKE_PX}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

export function ArrowRightIcon({ size = 12, className = "" }: IconProps) {
  return (
    <ArrowRight
      size={opticalSize(size)}
      strokeWidth={STROKE_PX}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

export function ArrowLeftIcon({ size = 12, className = "" }: IconProps) {
  return (
    <ArrowLeft
      size={opticalSize(size)}
      strokeWidth={STROKE_PX}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

export function ArrowDownIcon({ size = 12, className = "" }: IconProps) {
  return (
    <ArrowDown
      size={opticalSize(size)}
      strokeWidth={STROKE_PX}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

export function CheckIcon({ size = 12, className = "" }: IconProps) {
  return (
    <Check
      size={opticalSize(size)}
      strokeWidth={1.75}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

export function CloseIcon({ size = 12, className = "" }: IconProps) {
  return (
    <X
      size={opticalSize(size)}
      strokeWidth={STROKE_PX}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

export function PlusIcon({ size = 12, className = "" }: IconProps) {
  return (
    <Plus
      size={opticalSize(size)}
      strokeWidth={STROKE_PX}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

export function MinusIcon({ size = 12, className = "" }: IconProps) {
  return (
    <Minus
      size={opticalSize(size)}
      strokeWidth={STROKE_PX}
      absoluteStrokeWidth
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}
