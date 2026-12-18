import type { CapabilitySlug } from "./capabilities";

export type CaseStudySlug =
  | "app-builder"
  | "generative-fill"
  | "cocoding"
  | "hashmato"
  | "igot";

export interface CaseStudySectionBlock {
  title: string;
  body: string;
}

export interface CaseStudyMetric {
  value: string;
  label: string;
  context: string;
}

export interface CaseStudy {
  slug: CaseStudySlug;
  index: string;
  title: string;
  shortTitle: string;
  company: string;
  companyContext: string;
  liveUrl: string;
  liveLabel: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  disciplines: string[];
  capabilitySlugs: CapabilitySlug[];
  heroMetrics: [CaseStudyMetric, CaseStudyMetric, CaseStudyMetric];
  highlights: string[];
  overview: string[];
  context: string[];
  built: string[];
  led?: string[];
  challenges: CaseStudySectionBlock[];
  decisions: CaseStudySectionBlock[];
  implementation: CaseStudySectionBlock[];
  outcomes: CaseStudyMetric[];
  stack: string[];
  related: [CaseStudySlug, CaseStudySlug];
  seoDescription: string;
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "app-builder",
    index: "01",
    title: "ImagineArt Workflows: App Builder & Canvas Systems",
    shortTitle: "Workflows & App Builder",
    company: "ImagineArt",
    companyContext: "AI image and video creation platform with 100M+ users across web and mobile (platform scale, not users acquired).",
    liveUrl: "https://www.imagine.art",
    liveLabel: "imagine.art",
    role: "Senior Frontend Engineer",
    period: "Feb 2026 – Sep 2026",
    location: "San Francisco, CA (remote)",
    summary:
      "Intelligent App Builder selection planner, group slot auto-wiring, starter presets, and zoom-aware LOD on a GPU-powered canvas built to keep 10k-node workflows at 120fps.",
    disciplines: ["App Builder", "Graph Planner", "Zoom-Aware LOD"],
    capabilitySlugs: ["01-node-canvas", "02-ai-products", "03-full-stack"],
    heroMetrics: [
      {
        value: "~20%",
        label: "faster canvas rendering",
        context: "Zoom-aware 6-tier media loading and identity-based memoization.",
      },
      {
        value: "120 fps",
        label: "live pan & zoom",
        context: "8.3 ms median frame (p95 9.3 ms) measured on a 120 Hz display once media is cached.",
      },
      {
        value: "2,152",
        label: "web app commits",
        context: "Across all branches Feb–Sep 2026; #1 of 33 contributors.",
      },
    ],
    highlights: [
      "A graph planner derives each app’s entry inputs and final outputs from dependency and reachability rules.",
      "One-click “Build App” from any canvas selection, with a live preview on hover.",
      "Canvas rendering about 20% faster: image, video, and import nodes load only the resolution their zoom needs.",
    ],
    overview: [
      "ImagineArt Workflows lets creators chain AI image and video models on a node-based canvas. I architected and launched App Builder, which turns those workflows into publishable, monetizable apps with in-editor test runs and a guided publish flow.",
      "Around it, I worked across the canvas itself: zoom-aware media loading, group connections that wire a whole selection in one drag, shared node components adopted across dozens of node types, and nodes such as Creative Analyzer, Ad Maker, Storyboard, and the Combine Audio & Video timeline.",
    ],
    context: [
      "A workflow graph makes sense to the person who built it. An app has to make sense to everyone else. To publish one, the system needs to know which nodes are the app’s inputs, which are its results, and which are internal steps the end user should never see.",
      "Creators can select any part of a canvas, so that answer can’t be configured by hand for every selection. It has to come from the structure of the graph itself.",
    ],
    built: [
      "Worked across workflows running on a GPU-powered canvas capable of 10k heavy nodes at 120fps, shipping starter presets, zoom-scaled toolbars, and node-level rendering optimizations.",
      "Architected and launched App Builder for ImagineArt Workflows: in-editor test runs, starter presets, and a guided publish flow.",
      "Built Intelligently Build App from any canvas or section selection: a graph planner walks wired edges and wireless bindings to infer entry inputs and terminal outputs, previewing them live on hover.",
      "Improved canvas rendering by about 20% via zoom-aware LOD (Full ≥ 75%, Simple 40–75%, Minimal < 40%) and 6 resolution asset variations across image, video, and import nodes.",
      "Built group connections: drag a whole section or multi-selection onto a node to validate handle types, skip incompatible ports, and auto-expand multi-instance slots up to the node’s limit.",
      "Engineered reusable canvas components: a config-driven action toolbar used by 45 node types, a resize system used by 30, and a floating results carousel with inertial panning used by 29.",
    ],
    challenges: [
      {
        title: "Deriving a contract from an arbitrary selection",
        body: "A selection can be a whole workflow or a fragment of one. The app’s inputs and outputs had to be inferred from how the selected nodes depend on each other, not from manual configuration.",
      },
      {
        title: "Keeping a media-heavy canvas responsive",
        body: "Workflow nodes show generated images and video at every zoom level. Loading full-resolution media everywhere makes panning and zooming expensive, and re-rendering media on every frame makes it worse.",
      },
      {
        title: "Consistency across dozens of node types",
        body: "Toolbars, resizing, and result browsing rebuilt per node type drift apart in behavior and cost. They needed to be shared without becoming rigid.",
      },
    ],
    decisions: [
      {
        title: "Plan from the graph, not from settings",
        body: "The planner walks dependencies and reachability inside the selection to find where data enters and where final results leave. The creator selects; the system works out the contract.",
      },
      {
        title: "Show the plan before building it",
        body: "Hovering Build App paints the plan onto the canvas: inputs highlight in violet, outputs in amber, everything else dims. Hover and click share one planner, so what is previewed is exactly what gets built.",
      },
      {
        title: "Load only the pixels the zoom level needs",
        body: "Image, video, and import nodes pick one of 6 resolution variations by zoom bucket. A node re-renders only when zoom crosses a bucket, never per frame, and node renders memoize on data identity.",
      },
      {
        title: "Configure shared components per node type",
        body: "The action toolbar is driven by configuration, so each node type declares its actions instead of shipping its own toolbar.",
      },
    ],
    implementation: [
      {
        title: "Selection to app",
        body: "Select nodes, plan, preview on hover, build, test-run inside the editor, then publish through a guided flow.",
      },
      {
        title: "Zoom-aware media",
        body: "Six resolution tiers for image, video, and import nodes, level-of-detail thumbnails when zoomed out, and re-renders only when zoom crosses a tier.",
      },
      {
        title: "Group connections",
        body: "One drag connects a whole group: each member is checked against the target’s supported input types and lands in its own slot, with incompatible handles dimmed during drag.",
      },
      {
        title: "Platform components",
        body: "Action toolbar (45 node types), resize system (30), and a floating results carousel with inertial panning (29).",
      },
    ],
    outcomes: [
      {
        value: "~20%",
        label: "faster canvas rendering",
        context: "From zoom-aware image and video loading and identity-based memoization.",
      },
      {
        value: "120 fps",
        label: "pan and zoom on an image- and video-heavy workflow",
        context: "Measured on the live canvas on a 120 Hz display: median frame 8.3 ms, p95 9.3 ms once cached. A team result that includes my rendering work.",
      },
      {
        value: "2,152",
        label: "commits to the ImagineArt web app",
        context: "Every commit across all branches, Feb to Sep 2026. The most of 33 contributors.",
      },
      {
        value: "100M+",
        label: "users on the ImagineArt platform",
        context: "The scale of the product I shipped into, not users I acquired.",
      },
    ],
    stack: ["PixiJS 8", "React", "TypeScript", "React Flow", "Zustand", "TanStack Query", "WebSockets", "Graph algorithms"],
    related: ["generative-fill", "igot"],
    seoDescription:
      "Case study: App Builder for ImagineArt Workflows, turning node-based AI workflows into publishable apps, and ~20% faster canvas rendering.",
  },
  {
    slug: "generative-fill",
    index: "02",
    title: "Generative Fill, Compositor & Creative Studio Nodes",
    shortTitle: "Creative Studio Nodes",
    company: "ImagineArt",
    companyContext: "AI image and video creation platform with 100M+ users across web and mobile (platform scale, not editor usage).",
    liveUrl: "https://www.imagine.art",
    liveLabel: "imagine.art",
    role: "Senior Frontend Engineer",
    period: "Feb 2026 – Sep 2026",
    location: "San Francisco, CA (remote)",
    summary:
      "Production creative nodes inside ImagineArt: Generative Fill (inpaint/outpaint), Konva Compositor, Combine Audio & Video tracker timeline, Ad Maker, Storyboard, Sound Effects, and Brainsuite Creative Analyzer.",
    disciplines: ["Konva Canvas", "A/V Timeline", "Creative Analyzer"],
    capabilitySlugs: ["01-node-canvas", "02-ai-products"],
    heroMetrics: [
      {
        value: "2",
        label: "AI image editors shipped",
        context: "Generative Fill and Compositor, architected and built for ImagineArt.",
      },
      {
        value: "0 ms",
        label: "mask-to-preview feedback",
        context: "Optimistic canvas previews respond immediately while generation runs.",
      },
      {
        value: "100M+",
        label: "platform reach",
        context: "ImagineArt’s platform user base across web and mobile (context only).",
      },
    ],
    highlights: [
      "Inpainting and outpainting with optimistic previews and reusable masks.",
      "Konva multi-layer editing with smart guides, blend modes, and undo/redo.",
      "AI text-layer extraction, so text in an image can become its own layer.",
    ],
    overview: [
      "I built two AI image editors for ImagineArt. Generative Fill handles inpainting and outpainting. Compositor is a multi-layer editor built on Konva.",
      "Both had to feel like creative software rather than a form that submits a prompt: direct manipulation first, generation in the background. Generative Fill edits a node in place while the rest of the workflow blurs; Compositor opens a full editor with layers, an artboard, and properties.",
    ],
    context: [
      "Generation takes time, and editing is a loop. If every brush stroke waits on a model round trip, people stop experimenting.",
      "Layered composition brings its own expectations from desktop tools: alignment that snaps, blend modes that behave, and an undo history people can trust.",
    ],
    built: [
      "Generative Fill: inpainting and outpainting with optimistic 0ms canvas previews and reusable masks.",
      "Compositor: multi-layer editing on Konva with artboard size presets, smart snap guides, blend modes, AI text-layer extraction, and undo/redo.",
      "Combine Audio & Video: dual-track 0:00–0:30 audio/video tracker timeline with playhead scrub, per-track mute controls, and GPU snapshot strip rendering.",
      "Creative Analyzer (Brainsuite): ACE score ring, 3-band KPI meters, 5-band demo prediction scale, attention heatmaps, Area of Interest, visual hierarchy, and paginated PDF / XLSX / CSV report export.",
      "Workflow media nodes: Ad Maker (UGC/Hook/Scene slots), Storyboard (3×3 4K grid & camera controls), and Sound Effects (ElevenLabs sfx).",
    ],
    challenges: [
      {
        title: "Model latency inside an editing loop",
        body: "A fill request takes far longer than a brush stroke. The editor had to stay responsive while results were still on their way.",
      },
      {
        title: "Masks people want to keep",
        body: "Iterating on one region means generating against the same mask more than once. Repainting it every time breaks the loop.",
      },
      {
        title: "Desktop-grade layering in a browser",
        body: "Multiple layers, alignment, blending, and history all have to agree with each other on a canvas.",
      },
    ],
    decisions: [
      {
        title: "Optimistic previews",
        body: "The canvas reflects the requested edit immediately and reconciles when the generated result arrives.",
      },
      {
        title: "Masks as reusable input",
        body: "A painted mask can be reused for the next generation instead of being redrawn.",
      },
      {
        title: "Konva for the layer model",
        body: "Compositor uses Konva’s scene graph for layers, with smart guides, blend modes, and an undo/redo history on top.",
      },
    ],
    implementation: [
      {
        title: "Generative Fill",
        body: "Inpainting inside a mask, outpainting beyond the frame, optimistic previews, and mask reuse.",
      },
      {
        title: "Compositor",
        body: "Konva layers with smart guides, blend modes, undo/redo, and AI text-layer extraction.",
      },
    ],
    outcomes: [
      {
        value: "2",
        label: "AI image editors shipped",
        context: "Generative Fill and Compositor, both built by me for ImagineArt.",
      },
      {
        value: "100M+",
        label: "users on the ImagineArt platform",
        context: "Platform scale, not a measure of either editor’s usage.",
      },
    ],
    stack: ["React", "TypeScript", "Konva", "HTML Canvas"],
    related: ["app-builder", "cocoding"],
    seoDescription:
      "Case study: Generative Fill and Compositor, two ImagineArt AI image editors with inpainting, outpainting, optimistic previews, and Konva multi-layer editing.",
  },
  {
    slug: "cocoding",
    index: "03",
    title: "cocoding.ai: AI application builder",
    shortTitle: "cocoding.ai",
    company: "cocoding.ai",
    companyContext: "AI app builder turning natural-language prompts into full-stack SaaS applications.",
    liveUrl: "https://cocoding.ai",
    liveLabel: "cocoding.ai",
    role: "Software Engineer (part-time)",
    period: "Nov 2024 – Feb 2026",
    location: "France (remote)",
    summary:
      "A browser IDE and real-time AI chat that turn a prompt into a working full-stack app, built from the first commit to production.",
    disciplines: ["Browser IDE", "Database Studio", "SSE Timeline"],
    capabilitySlugs: ["02-ai-products", "03-full-stack", "06-realtime-ides"],
    heroMetrics: [
      {
        value: "80%",
        label: "web performance gain",
        context: "Code splitting, dynamic imports, critical-CSS inlining, and re-render profiling.",
      },
      {
        value: "100",
        label: "Lighthouse SEO / A11y / BP",
        context: "Public-facing platform scores alongside 91 Performance.",
      },
      {
        value: "73%",
        label: "surviving frontend code",
        context: "67% of frontend commits; 100% of Database Explorer and >95% of AI chat.",
      },
    ],
    highlights: [
      "Browser IDE: Monaco, a file explorer, Output and Terminal xterm.js sessions on each chat’s Kubernetes pod, and a live preview.",
      "Agent output streamed over SSE into a live timeline, while the preview animates the step in progress.",
      "Web performance improved by 80%, reaching Lighthouse 100 in SEO, Accessibility, and Best Practices, and 91 in Performance.",
    ],
    overview: [
      "cocoding.ai turns natural-language prompts into full-stack SaaS applications. I architected and built its frontend from the first commit to production in Next.js, React, and TypeScript, and defined the state, API, and edge-auth layers.",
      "Around them I built the Database Explorer, the WebSocket layer behind chat, code generation, files, and terminal, and the live preview that shows what the agents are doing while they work.",
      "By the end, I had written 67% of the frontend’s commits, and 73% of the code still in production was mine.",
    ],
    context: [
      "An AI app builder has to show work that’s happening somewhere else: agents writing files, commands running in a container, an app booting in a preview. If the interface goes quiet, people assume it’s broken.",
      "It also has to feel like a real development environment, because the people using it will read and edit the generated code.",
    ],
    built: [
      "Architected and built the frontend from first commit to production (Next.js, React, TypeScript), including the state (Zustand, TanStack Query), API, and edge-auth layers.",
      "Built a browser-based IDE around Monaco Editor: a file explorer, Output and Terminal xterm.js sessions attached to each chat’s Kubernetes pod, and a live preview.",
      "Built the Database Explorer: Tables, Query, and Schema views with a SQL editor and query history, a filterable, paginated data table with a record editor, and ER diagrams auto-laid-out with React Flow and ELK.js.",
      "Designed a real-time AI chat that streams multi-agent output over SSE into a live timeline: a block per specialist agent with its instructions, then grouped file operations and Bash commands as they happen.",
      "Built the live activity preview: while agents work, the preview animates the current step (code typing into the file being written, a terminal, a file grid) above a message such as “Crafting interface: Creating TodoList.tsx component”.",
      "Engineered a reusable WebSocket layer for 4 real-time channels (chat, code generation, files, terminal) with token refresh, auto-reconnect capped at 5 attempts, ping/pong heartbeats, and tab-focus recovery.",
      "Improved web performance by 80% through code splitting, dynamic imports, critical-CSS inlining, and React re-render profiling.",
      "Localized the platform and MDX blog into 16 languages (next-intl), with JSON-LD, sitemaps, and hreflang SEO.",
    ],
    challenges: [
      {
        title: "Making remote work visible",
        body: "Multi-agent generation produces a stream of agent hand-offs, file edits, and commands, while the preview has nothing to show until the app boots. The interface had to present the work as it happened, in order.",
      },
      {
        title: "Four real-time channels that must not drop",
        body: "Chat, code generation, files, and terminal each need a live connection that survives expired tokens, flaky networks, and background tabs.",
      },
      {
        title: "An IDE that still loads fast",
        body: "Monaco, terminals, and diagrams are heavy. Public pages also needed to rank and stay accessible.",
      },
    ],
    decisions: [
      {
        title: "A timeline, not a spinner",
        body: "Agent output streams into a live timeline of agent blocks, file groups, and Bash commands, and the empty preview animates the step in progress, so progress is legible step by step.",
      },
      {
        title: "One WebSocket layer for every channel",
        body: "One base service handles token refresh, auto-reconnect capped at 5 attempts, ping/pong heartbeats, and tab-focus recovery, and each of the 4 channels extends it.",
      },
      {
        title: "Load the IDE only when it’s needed",
        body: "Code splitting, dynamic imports, critical-CSS inlining, and re-render profiling took web performance up by 80%.",
      },
    ],
    implementation: [
      {
        title: "Browser IDE",
        body: "Monaco Editor, a file explorer that collapses to an activity bar, Output and Terminal xterm.js sessions attached to the chat’s Kubernetes pod, and a live preview.",
      },
      {
        title: "Database Explorer",
        body: "Tables, Query, and Schema views over a dedicated database WebSocket. ER diagrams lay out top-down with ELK’s layered algorithm, with search, reset, and PNG or SVG export.",
      },
      {
        title: "Global reach",
        body: "Platform and MDX blog localized into 16 languages with next-intl, plus JSON-LD, sitemaps, and hreflang.",
      },
    ],
    outcomes: [
      {
        value: "80%",
        label: "web performance improvement",
        context: "Code splitting, dynamic imports, critical-CSS inlining, and re-render profiling.",
      },
      {
        value: "100",
        label: "Lighthouse SEO, Accessibility, and Best Practices",
        context: "Reported scores for the public-facing platform, with 91 Performance.",
      },
      {
        value: "16",
        label: "languages",
        context: "Platform and MDX blog localized with next-intl.",
      },
      {
        value: "73%",
        label: "of production frontend code written by me",
        context: "Measured by surviving lines, including all of the Database Explorer and over 95% of the chat. And 67% of the frontend’s commits.",
      },
    ],
    stack: ["Next.js", "React", "TypeScript", "Monaco Editor", "xterm.js", "ELK.js", "SSE", "WebSockets", "next-intl"],
    related: ["igot", "app-builder"],
    seoDescription:
      "Case study: the cocoding.ai browser IDE, real-time agent timeline, and Database Explorer, built from first commit to production with an 80% performance gain.",
  },
  {
    slug: "hashmato",
    index: "04",
    title: "Hashmato: multi-tenant cloud POS",
    shortTitle: "Hashmato",
    company: "Hashmato",
    companyContext:
      "Cloud POS for F&B and retail operators, part of RBS’s hospitality portfolio (4,800+ properties, 35+ countries; portfolio context).",
    liveUrl: "https://hashmato.com",
    liveLabel: "hashmato.com",
    role: "Software Engineer II",
    period: "Sep 2025 – Mar 2026",
    location: "Singapore (remote)",
    summary:
      "Payment, delivery, pricing, and ordering services for a database-per-tenant POS, where every tenant brings its own providers.",
    disciplines: ["Multi-Tenant", "Payments", "Kubernetes"],
    capabilitySlugs: ["04-multi-tenant", "05-payments", "07-cloud-leadership"],
    heroMetrics: [
      {
        value: "4",
        label: "payment providers, 1 adapter",
        context: "Stripe, Omise, PayNow QR, and an in-house gateway selected per tenant.",
      },
      {
        value: "30+",
        label: "domain modules shared",
        context: "Running on one shared data-access layer over database-per-tenant PostgreSQL.",
      },
      {
        value: "1 query",
        label: "per page for overrides",
        context: "Eliminated an N+1 bottleneck in the context-aware pricing engine.",
      },
    ],
    highlights: [
      "One adapter interface for Stripe, Omise, PayNow QR, and an in-house gateway.",
      "Deliveroo, Grab, and Delivery Hero behind one partner interface.",
      "A shared data-access layer behind 30+ domain modules on database-per-tenant PostgreSQL.",
    ],
    overview: [
      "Hashmato is a cloud POS for food-and-beverage and retail operators. I worked on its backend: the payment gateway, the food-delivery integration service, the shared data-access layer, a pricing engine, and a stored-value ordering backend.",
      "Every one of these runs per tenant, and each tenant can be configured differently.",
    ],
    context: [
      "In a multi-tenant POS, tenants don’t share a payment provider, a delivery partner, or a price list. One tenant takes Stripe, another PayNow QR. One sells on Grab, another on Deliveroo.",
      "Money and orders also leave no room for partial failure. Webhooks can arrive more than once, partners retry, and refunds have to reconcile.",
    ],
    built: [
      "Architected a multi-provider payment gateway: Stripe, Omise, PayNow QR, or an in-house gateway behind one adapter interface, with HMAC-verified webhooks and BullMQ retries.",
      "Built a food-delivery integration service connecting POS menus and orders to Deliveroo, Grab, and Delivery Hero: menu sync, order ingestion, store status, and OAuth2/HMAC webhooks.",
      "Designed the shared data-access layer behind 30+ domain modules of a database-per-tenant PostgreSQL/TypeORM platform: nested-relation filters, transactional bulk upserts, streaming export, and queued Excel import.",
      "Built a context-aware pricing engine from scratch (brand, location, channel, and timezone schedules), then removed an N+1 bottleneck by batching per-item override lookups into one query per page.",
      "Delivered a stored-value ordering backend: cart and combos, prepaid wallets, auto-recharge, ledgered refunds, and partial cancellations, using PostgreSQL transactions and atomic Redis Lua queue numbering.",
      "Extended Kubernetes delivery for 7 NestJS microservices (Helm, helmfile, SOPS, Traefik) and containerized 3 new services with multi-stage Docker builds and GitHub Actions publishing to GHCR.",
    ],
    challenges: [
      {
        title: "Many providers, one checkout",
        body: "Each tenant can run a different payment provider, and the POS shouldn’t need to know which one.",
      },
      {
        title: "Partners that speak different protocols",
        body: "Delivery platforms each have their own menu formats, order flows, store status, and webhook security.",
      },
      {
        title: "Prices that depend on context",
        body: "The same item can cost different amounts by brand, location, channel, and time of day in the tenant’s timezone.",
      },
      {
        title: "Money that must always reconcile",
        body: "Wallets, auto-recharge, refunds, and partial cancellations all touch balances that must stay consistent.",
      },
    ],
    decisions: [
      {
        title: "Adapters behind one interface",
        body: "Payment providers and delivery partners each implement a single interface. Webhooks are verified with HMAC (and OAuth2 where partners require it) and retried through BullMQ.",
      },
      {
        title: "Database per tenant, shared access layer",
        body: "Tenants keep separate PostgreSQL databases, while 30+ domain modules share one data-access layer for filtering, bulk upserts, export, and import.",
      },
      {
        title: "Batch the lookups",
        body: "The pricing engine’s first version looked up overrides per item. Batching them into one PostgreSQL query per page removed the N+1.",
      },
      {
        title: "Transactions and atomic counters",
        body: "Ordering uses PostgreSQL transactions for balances and ledgered refunds, and Redis Lua scripts for atomic queue numbers.",
      },
    ],
    implementation: [
      {
        title: "Payment gateway",
        body: "Stripe, Omise, PayNow QR, and an in-house gateway behind one adapter, with HMAC-verified webhooks and BullMQ retries.",
      },
      {
        title: "Delivery integrations",
        body: "Deliveroo, Grab, and Delivery Hero: menu sync, order ingestion, store status, OAuth2/HMAC webhooks.",
      },
      {
        title: "Delivery pipeline",
        body: "7 NestJS microservices on Kubernetes with Helm, helmfile, SOPS, and Traefik; 3 new services containerized with GitHub Actions to GHCR.",
      },
    ],
    outcomes: [
      {
        value: "4",
        label: "payment providers behind one adapter",
        context: "Stripe, Omise, PayNow QR, and an in-house gateway, chosen per tenant.",
      },
      {
        value: "30+",
        label: "domain modules on one data-access layer",
        context: "Database-per-tenant PostgreSQL with TypeORM.",
      },
      {
        value: "1 query",
        label: "per page for price overrides",
        context: "Replaced an N+1 lookup in the pricing engine’s first version.",
      },
      {
        value: "7",
        label: "NestJS microservices on Kubernetes delivery",
        context: "Extended with Helm, helmfile, SOPS, and Traefik.",
      },
    ],
    stack: ["NestJS", "TypeScript", "PostgreSQL", "TypeORM", "Redis", "BullMQ", "Docker", "Kubernetes", "Helm"],
    related: ["cocoding", "igot"],
    seoDescription:
      "Case study: payment, delivery, pricing, and ordering services for Hashmato’s multi-tenant cloud POS, built on NestJS, PostgreSQL, Redis, and Kubernetes.",
  },
  {
    slug: "igot",
    index: "05",
    title: "iGOT.ai: AI agents and workflow platform",
    shortTitle: "iGOT.ai",
    company: "iGOT.ai",
    companyContext: "No-code platform for building LLM-powered virtual assistants and workflow agents.",
    liveUrl: "https://igot.ai",
    liveLabel: "igot.ai",
    role: "Frontend Engineer, then Engineering Manager",
    period: "Mar 2024 – Mar 2025",
    location: "Vietnam (remote)",
    summary:
      "The graph engine behind a no-code AI agent builder, then leading the team that built five AI and Web3 products on top of it.",
    disciplines: ["DAG Engine", "Multi-Agent RAG", "Engineering Mgmt"],
    capabilitySlugs: ["01-node-canvas", "02-ai-products", "07-cloud-leadership"],
    heroMetrics: [
      {
        value: "23",
        label: "task-node types",
        context: "Running on one React Flow graph engine with edge-to-execution sync.",
      },
      {
        value: "7",
        label: "engineers managed",
        context: "Across 5 AI and Web3 products with shared CI/CD and quality gates.",
      },
      {
        value: "6",
        label: "stage RAG pipeline",
        context: "Shipped for a Vietnamese government client with versioned AI audit trail.",
      },
    ],
    highlights: [
      "Architected the React Flow graph engine that syncs canvas edges with backend execution order.",
      "Auto-layout and optimistic node creation across 23 task-node types.",
      "Managed and mentored 7 engineers across 5 AI and Web3 products.",
    ],
    overview: [
      "iGOT.ai is a no-code platform for building LLM-powered assistants and workflow agents. I joined as a frontend engineer and architected the graph engine behind iGOT.ai Studio’s agent builder.",
      "Six months later I became engineering manager, leading 7 engineers across 5 AI and Web3 products, including a multi-agent RAG platform for a government client.",
    ],
    context: [
      "In a no-code agent builder, the canvas is the program. If what people draw and what the backend runs disagree, the product is wrong in a way users can’t debug.",
      "As a manager, the problem shifted from one engine to five products that needed consistent builds, reviews, and delivery.",
    ],
    built: [
      "Architected the graph engine behind iGOT.ai Studio’s no-code AI agent builder in React Flow, syncing canvas edges with backend execution order.",
      "Added auto-layout and optimistic node creation; the engine powers 23 task-node types.",
      "Developed the iGOT.ai mobile app with voice-based AI interaction in React Native, and published the @igot.ai/react-native npm package.",
      "Implemented a Siri-like voice assistant for EMDDI, a ride-hailing app, and a Flutter chat-bubble boilerplate to embed iGOT.ai agents in iHanoi.",
    ],
    led: [
      "Managed and mentored 7 engineers across 5 AI and Web3 products; standardized containerized builds, CI/CD, and pre-commit quality gates.",
      "Architected and shipped a full-stack AI audit platform for a Vietnamese government client: a 6-stage multi-agent RAG pipeline, role-based access, and versioned AI results with a full audit trail.",
      "Architected and led Workbook, a NotebookLM-style research app with multi-agent workflows and Google Docs/Sheets/Drive sources, built with Python, FastAPI, and PostgreSQL.",
      "Led delivery of Datalog (formerly Catalog): owned the project plan and ran architecture walkthroughs and code reviews.",
      "Led development of OpenWare, a Solana DeFi platform with an AI-powered token launcher and a real-time multi-wallet trading interface.",
    ],
    challenges: [
      {
        title: "The canvas is the program",
        body: "Edges drawn on the canvas had to match the order the backend actually executes tasks in.",
      },
      {
        title: "Graphs that stay readable",
        body: "As people add nodes, layouts tangle. New nodes also need to appear instantly, before the server confirms them.",
      },
      {
        title: "Five products, one team",
        body: "Different stacks and deadlines needed shared standards for builds, CI/CD, and quality.",
      },
    ],
    decisions: [
      {
        title: "Edges define execution order",
        body: "The graph engine keeps canvas edges and backend execution order in sync, so what users draw is what runs.",
      },
      {
        title: "Auto-layout and optimistic nodes",
        body: "Layout runs automatically and new nodes appear immediately, then reconcile with the backend.",
      },
      {
        title: "Standardize the delivery path",
        body: "Containerized builds, CI/CD, and pre-commit quality gates across the team’s products.",
      },
      {
        title: "Audit everything the AI decides",
        body: "The government platform keeps versioned AI results with a full audit trail, behind role-based access.",
      },
    ],
    implementation: [
      {
        title: "Graph engine",
        body: "React Flow canvas with edge-to-execution-order sync, auto-layout, and optimistic node creation for 23 task-node types.",
      },
      {
        title: "AI audit platform",
        body: "6-stage multi-agent RAG pipeline, role-based access, versioned results, and an audit trail.",
      },
      {
        title: "Mobile and embeds",
        body: "React Native voice app, the @igot.ai/react-native package, and a Flutter chat bubble for iHanoi.",
      },
    ],
    outcomes: [
      {
        value: "23",
        label: "task-node types on one graph engine",
        context: "iGOT.ai Studio’s no-code agent builder.",
      },
      {
        value: "7",
        label: "engineers managed and mentored",
        context: "Across 5 AI and Web3 products, as engineering manager.",
      },
      {
        value: "6",
        label: "stage multi-agent RAG pipeline",
        context: "Shipped for a Vietnamese government client, with a full audit trail.",
      },
    ],
    stack: ["React", "React Flow", "TypeScript", "Python", "FastAPI", "PostgreSQL", "React Native", "Flutter", "Docker", "CI/CD"],
    related: ["app-builder", "cocoding"],
    seoDescription:
      "Case study: the React Flow graph engine behind iGOT.ai’s no-code AI agent builder, and leading 7 engineers across 5 AI products as engineering manager.",
  },
];

export interface OtherShippedWorkItem {
  company: string;
  title: string;
  description: string;
}

export const otherShippedWork: OtherShippedWorkItem[] = [
  {
    company: "ImagineArt",
    title: "AI video and audio nodes",
    description:
      "Ad Maker (video ads from product, avatar, and template selections), Storyboard, Sound Effects, and Combine Video, plus the audio/video merger rebuilt as a multi-track timeline.",
  },
  {
    company: "ImagineArt",
    title: "Creative Analyzer",
    description:
      "Ad-effectiveness predictions for enterprise clients through Brainsuite’s scoring API, with a schema-driven test wizard, reports for 3 ad formats, and PDF/XLSX/CSV export.",
  },
  {
    company: "iGOT.ai",
    title: "Workbook",
    description:
      "A NotebookLM-style research app with multi-agent workflows, Google Docs/Sheets/Drive sources, and chart and Mermaid visualizations. Architected and led; Python, FastAPI, PostgreSQL.",
  },
  {
    company: "iGOT.ai",
    title: "Mobile app and @igot.ai/react-native",
    description:
      "Voice-based AI interaction in React Native, and a published npm package for embedding iGOT.ai assistants in third-party apps. Also a Siri-like voice assistant for the EMDDI ride-hailing app.",
  },
  {
    company: "iGOT.ai",
    title: "OpenWare",
    description:
      "Led development of a Solana DeFi platform with an AI-powered token launcher, AMM trading, liquidity management, and a real-time multi-wallet trading interface.",
  },
  {
    company: "BeWeddy",
    title: "Wedding platform",
    description:
      "Architected and built the full platform on Next.js, NestJS, and MongoDB, with Stripe Connect payouts to couples and venues and an Evite Canva app for invitations.",
  },
  {
    company: "SoftTribe",
    title: "React Flow client projects",
    description: "Led delivery of 10+ client projects built on node-based interfaces, most centered on AI integrations.",
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((item) => item.slug === slug);
}

export function getNextCaseStudy(slug: CaseStudySlug): CaseStudy {
  const index = caseStudies.findIndex((item) => item.slug === slug);
  return caseStudies[(index + 1) % caseStudies.length];
}
