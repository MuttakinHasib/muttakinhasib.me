"use client";

import { useEffect, useState } from "react";

/**
 * Tracks whether the primary pointer is coarse with no hover (touch phones/tablets).
 * Uses capability media queries rather than user-agent sniffing or screen width.
 */
export function useCoarsePointer(): boolean {
  const [isCoarse, setIsCoarse] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(hover: none) and (pointer: coarse)");
    if (!mq) return;
    const sync = () => setIsCoarse(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  return isCoarse;
}
