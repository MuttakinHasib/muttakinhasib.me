"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { CaseStudySlug } from "@/data/case-studies";

function ShowcaseSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="aspect-[16/10] w-full rounded-[12px] border border-[var(--line)] bg-[var(--paper-2)]"
    />
  );
}

const AppBuilderShowcase = dynamic(
  () => import("./AppBuilderShowcase").then((m) => m.AppBuilderShowcase),
  { ssr: false, loading: ShowcaseSkeleton }
);
const GenerativeFillShowcase = dynamic(
  () => import("./GenerativeFillShowcase").then((m) => m.GenerativeFillShowcase),
  { ssr: false, loading: ShowcaseSkeleton }
);
const CocodingShowcase = dynamic(
  () => import("./CocodingShowcase").then((m) => m.CocodingShowcase),
  { ssr: false, loading: ShowcaseSkeleton }
);
const HashmatoShowcase = dynamic(
  () => import("./HashmatoShowcase").then((m) => m.HashmatoShowcase),
  { ssr: false, loading: ShowcaseSkeleton }
);
const IgotShowcase = dynamic(
  () => import("./IgotShowcase").then((m) => m.IgotShowcase),
  { ssr: false, loading: ShowcaseSkeleton }
);

export function CaseStudyShowcase({
  slug,
  mode = "compact",
}: {
  slug: CaseStudySlug;
  mode?: "compact" | "expanded";
}) {
  switch (slug) {
    case "app-builder":
      return <AppBuilderShowcase mode={mode} />;
    case "generative-fill":
      return <GenerativeFillShowcase mode={mode} />;
    case "cocoding":
      return <CocodingShowcase mode={mode} />;
    case "hashmato":
      return <HashmatoShowcase mode={mode} />;
    case "igot":
      return <IgotShowcase mode={mode} />;
  }
}
