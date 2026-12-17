"use client";

import React, { useEffect, useRef, useState } from "react";
import { CocodingWorkspace } from "./cocoding/cocoding-workspace";

const IDE_DESIGN_W = 1120;
const IDE_DESIGN_H = 608;

export function CocodingShowcase({
  mode = "compact",
}: {
  mode?: "compact" | "expanded";
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.56);

  useEffect(() => {
    if (mode !== "compact") return;
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setScale(Math.min(1, w / IDE_DESIGN_W));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  if (mode === "compact") {
    return (
      <div
        ref={wrapRef}
        data-no-lens="true"
        className="relative w-full overflow-hidden rounded-[12px] border border-white/10 bg-[#0c0224]"
        style={{ height: Math.round(IDE_DESIGN_H * scale) }}
      >
        <div
          style={{
            width: IDE_DESIGN_W,
            height: IDE_DESIGN_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <CocodingWorkspace />
        </div>
      </div>
    );
  }

  return (
    <div data-no-lens="true">
      <CocodingWorkspace />
    </div>
  );
}
