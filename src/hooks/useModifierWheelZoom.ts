"use client";

import { useEffect, type RefObject } from "react";
import { useReactFlow } from "@xyflow/react";

interface ModifierWheelZoomOptions {
  containerRef: RefObject<HTMLElement | null>;
  minZoom: number;
  maxZoom: number;
}

/**
 * Adds Cmd + mouse-wheel zoom around the pointer on macOS, complementing
 * React Flow's built-in `zoomOnPinch` (which handles trackpad pinch and Ctrl + wheel)
 * while leaving plain wheel scrolling free to scroll the page.
 */
export function useModifierWheelZoom({
  containerRef,
  minZoom,
  maxZoom,
}: ModifierWheelZoomOptions) {
  const { getViewport, setViewport } = useReactFlow();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (!e.metaKey || e.ctrlKey) return;
      e.preventDefault();

      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const { x, y, zoom } = getViewport();

      const delta = -e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.002);
      const nextZoom = Math.min(maxZoom, Math.max(minZoom, zoom * Math.pow(2, delta)));
      if (nextZoom === zoom) return;

      const scale = nextZoom / zoom;
      const nextX = px - (px - x) * scale;
      const nextY = py - (py - y) * scale;
      void setViewport({ x: nextX, y: nextY, zoom: nextZoom }, { duration: 0 });
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [containerRef, getViewport, maxZoom, minZoom, setViewport]);
}
