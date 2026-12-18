import type { CaseStudySlug } from "./case-studies";

export type CapabilitySlug =
  | "01-node-canvas"
  | "02-ai-products"
  | "03-full-stack"
  | "04-multi-tenant"
  | "05-payments"
  | "06-realtime-ides"
  | "07-cloud-leadership"
  | "08-mobile-apps";

export interface Capability {
  index: string;
  slug: CapabilitySlug;
  title: string;
  shortTitle: string;
  summary: string;
  detail: string;
  proofMetric: string;
  deliverables: string[];
  stack: string[];
  caseStudySlugs: CaseStudySlug[];
}

export const capabilities: Capability[] = [
  {
    index: "01",
    slug: "01-node-canvas",
    title: "Node & Canvas Editors",
    shortTitle: "Node & Canvas",
    summary: "PixiJS GPU canvas, React Flow, Konva, and 120 fps rendering.",
    detail:
      "GPU-powered workflow editors (10k+ nodes at 120 fps), layered Konva artboards, 6-tier zoom-aware media LOD, smart alignment guides, and ELK.js graph layout that stay responsive at scale.",
    proofMetric: "120 fps GPU canvas · 10k+ nodes",
    deliverables: [
      "Custom React Flow / xyflow node types, group connections, and port validation",
      "GPU-based canvas rendering (PixiJS) and 6-tier zoom-aware media LOD at 120 fps",
      "Konva layered image editors, brush masks, and multi-track video/audio timelines",
      "Deterministic ELK.js auto-layout and smart alignment guides",
    ],
    stack: ["PixiJS", "React Flow", "Konva", "HTML Canvas", "ELK.js", "Graph algorithms", "LOD media"],
    caseStudySlugs: ["app-builder", "generative-fill", "igot"],
  },
  {
    index: "02",
    slug: "02-ai-products",
    title: "AI Products & Agents",
    shortTitle: "AI & Agents",
    summary: "LLM workflows, multi-agent RAG, and SSE timelines.",
    detail:
      "Creative tools, multi-agent app builders, and 6-stage RAG audit pipelines where models take time to work and the interface keeps every step legible and responsive.",
    proofMetric: "23 task-node types · 6-stage RAG",
    deliverables: [
      "Streaming SSE timelines that expose live agent progress instead of spinners",
      "Multi-stage RAG audit and orchestration pipelines with typed schemas",
      "Visual workflow builders for LLM tools, image/video generation, and scoring APIs",
      "Optimistic UI updates, cancellation, and structured error recovery",
    ],
    stack: ["LLM integration", "Multi-agent RAG", "SSE streaming", "CrewAI", "Optimistic UI"],
    caseStudySlugs: ["app-builder", "cocoding", "igot"],
  },
  {
    index: "03",
    slug: "03-full-stack",
    title: "Full-Stack Web Apps",
    shortTitle: "Full-Stack Web",
    summary: "Next.js, React, TypeScript, and design craft.",
    detail:
      "Typed products built end to end from first commit to production, combining crisp interface physics, code splitting, and full internationalization.",
    proofMetric: "+80% perf · Lighthouse 100 SEO/A11y",
    deliverables: [
      "End-to-end Next.js App Router and TypeScript web applications from first commit",
      "Core Web Vitals tuning, route-level code splitting, and zero-shift layouts",
      "Internationalization (i18n) with next-intl and RTL-safe logical CSS",
      "WCAG 2.2 keyboard navigation, focus management, and semantic landmarks",
    ],
    stack: ["Next.js", "React", "TypeScript", "Zustand", "TanStack Query", "next-intl"],
    caseStudySlugs: ["cocoding", "app-builder"],
  },
  {
    index: "04",
    slug: "04-multi-tenant",
    title: "Multi-Tenant Backends",
    shortTitle: "Multi-Tenant",
    summary: "NestJS, PostgreSQL, Redis, and BullMQ.",
    detail:
      "Shared data-access layers behind 30+ domain modules on database-per-tenant PostgreSQL, context-aware pricing engines, and atomic Redis Lua queue numbering.",
    proofMetric: "30+ modules · 1-query batched pricing",
    deliverables: [
      "Database-per-tenant PostgreSQL connection routing and shared TypeORM repositories",
      "Batched context-aware pricing engines eliminating N+1 catalog queries",
      "Atomic Redis Lua counters and BullMQ background job pipelines",
      "Modular NestJS architectures scaled across 30+ domain modules",
    ],
    stack: ["NestJS", "PostgreSQL", "TypeORM", "Redis Lua", "BullMQ", "FastAPI"],
    caseStudySlugs: ["hashmato", "igot"],
  },
  {
    index: "05",
    slug: "05-payments",
    title: "Payments & Integrations",
    shortTitle: "Payments",
    summary: "Stripe, Omise, PayNow, and verified webhooks.",
    detail:
      "Multi-provider payment gateways and partner delivery adapters with HMAC/OAuth2 verification, BullMQ retries, stored-value wallets, and ledgered refunds.",
    proofMetric: "4 payment providers · 3 delivery APIs",
    deliverables: [
      "Unified multi-provider payment gateways (Stripe, Stripe Connect, Omise, PayNow QR)",
      "HMAC-256 and OAuth2 webhook verification with idempotent BullMQ retries",
      "Stored-value wallets, gift-card payouts, and ledgered refund reconciliation",
      "Partner food-delivery adapters for Grab, Deliveroo, and POS order sync",
    ],
    stack: ["Stripe", "Stripe Connect", "Omise", "PayNow QR", "Deliveroo", "Grab"],
    caseStudySlugs: ["hashmato"],
  },
  {
    index: "06",
    slug: "06-realtime-ides",
    title: "Real-Time & Browser IDEs",
    shortTitle: "Browser IDEs",
    summary: "Monaco, xterm.js, WebSockets, and ELK.js.",
    detail:
      "Browser-based development environments wired to Kubernetes pods, ER schema explorers, and multi-channel WebSocket layers with token refresh and tab-focus recovery.",
    proofMetric: "4 WS channels · live pod terminals",
    deliverables: [
      "Browser IDEs built around Monaco Editor with multi-file diff streaming",
      "Interactive xterm.js terminals wired directly to isolated Kubernetes pods",
      "Database explorers with auto-laid-out ELK.js ER diagrams",
      "Multi-channel WebSocket clients with token refresh and tab-focus recovery",
    ],
    stack: ["Monaco Editor", "xterm.js", "WebSockets", "SSE", "ELK.js", "React Flow"],
    caseStudySlugs: ["cocoding"],
  },
  {
    index: "07",
    slug: "07-cloud-leadership",
    title: "Cloud, DevOps & Leadership",
    shortTitle: "Cloud & Lead",
    summary: "Docker, Kubernetes, Helm, and mentoring teams.",
    detail:
      "Multi-stage Docker builds, Kubernetes delivery with Helm/helmfile/SOPS/Traefik across 7 NestJS services, and engineering management for 7 engineers across 5 products.",
    proofMetric: "7 engineers · 7 K8s microservices",
    deliverables: [
      "Multi-stage Docker images and Kubernetes delivery via Helm, helmfile, SOPS, and Traefik",
      "GitHub Actions CI/CD pipelines with typecheck, lint, and automated quality gates",
      "Hands-on engineering management and code review mentoring for 7 engineers",
      "Cross-timezone remote delivery with teams in the US, Singapore, France, and Vietnam",
    ],
    stack: ["Docker", "Kubernetes", "Helm", "SOPS", "Traefik", "GitHub Actions"],
    caseStudySlugs: ["hashmato", "igot"],
  },
  {
    index: "08",
    slug: "08-mobile-apps",
    title: "Mobile Apps & Native UI",
    shortTitle: "Mobile & Expo",
    summary: "React Native, Expo, Nitro Modules & 120Hz gestures.",
    detail:
      "Cross-platform iOS and Android apps built with Expo, React Native, Reanimated gesture physics, Nitro Modules / JSI native bridges, and published SDKs like @igot.ai/react-native.",
    proofMetric: "iOS & Android · Nitro / Expo",
    deliverables: [
      "Cross-platform iOS and Android apps built with Expo, Expo Router, and React Native",
      "60/120Hz Reanimated gesture physics, sheets, and native-feeling transitions",
      "High-throughput Nitro Modules / JSI native bridges and published npm SDKs (@igot.ai/react-native)",
      "EAS Build, EAS Update OTA rollouts, and App Store / Google Play delivery",
    ],
    stack: ["React Native", "Expo", "Nitro Modules", "Reanimated", "Expo Router", "Native UI"],
    caseStudySlugs: ["igot"],
  },
];

export function getCapabilityBySlug(slug: string): Capability | undefined {
  return capabilities.find((cap) => cap.slug === slug);
}
