"use client";

import React, { useEffect, useRef } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function AboutRoomTracker() {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const { unlockDiscovery } = usePortfolio();

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          unlockDiscovery("studio");
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [unlockDiscovery]);

  return <div ref={sentinelRef} aria-hidden="true" className="h-4 w-full" />;
}
