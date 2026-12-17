import React from "react";
import type { CaseStudySlug } from "@/data/case-studies";
import { AppBuilderShowcase } from "./AppBuilderShowcase";
import { GenerativeFillShowcase } from "./GenerativeFillShowcase";
import { CocodingShowcase } from "./CocodingShowcase";
import { HashmatoShowcase } from "./HashmatoShowcase";
import { IgotShowcase } from "./IgotShowcase";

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
