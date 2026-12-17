import type { MetadataRoute } from "next";
import { getRequestOrigin } from "@/lib/origin";
import { capabilities } from "@/data/capabilities";

const CASE_STUDY_SLUGS = [
  "app-builder",
  "generative-fill",
  "cocoding",
  "hashmato",
  "igot",
] as const;

const NOTE_SLUGS = [
  "8-3ms-frame-budget",
  "n-plus-1-pricing-query",
  "timeline-not-a-spinner",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getRequestOrigin();
  const lastModified = new Date("2026-10-12");

  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "monthly" as const },
    { path: "/work", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/capabilities", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/notes", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/start-project", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.75, changeFrequency: "monthly" as const },
  ];

  const caseRoutes = CASE_STUDY_SLUGS.map((slug) => ({
    url: `${origin}/work/${slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  const noteRoutes = NOTE_SLUGS.map((slug) => ({
    url: `${origin}/notes/${slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const capabilityRoutes = capabilities.map((cap) => ({
    url: `${origin}/capabilities/${cap.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${origin}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...capabilityRoutes,
    ...caseRoutes,
    ...noteRoutes,
  ];
}
