"use client";

import { useEffect } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function LostDiscoveryBeacon() {
  const { unlockDiscovery } = usePortfolio();

  useEffect(() => {
    unlockDiscovery("lost");
  }, [unlockDiscovery]);

  return null;
}
