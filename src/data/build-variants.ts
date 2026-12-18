export interface BuildPhaseStep {
  title: string;
  body: string;
}

export interface BuildCodeToken {
  text: string;
  tone?: "tag" | "attr" | "str" | "dim" | "plain";
}

export interface BuildCodeLine {
  num: string;
  tokens: BuildCodeToken[];
}

export interface BuildSwatchSpec {
  label: string;
  sub: string;
  fill: string;
  stroke?: string;
}

export interface BuildSpec {
  subtitle: string;
  ariaLabel: string;
  logoText: string;
  navItems: readonly [string, string, string];
  headingLines: readonly [string, string];
  typoSpec: string;
  leadLines: readonly [string, string, string];
  secondaryBtnLabel: string;
  urlText: string;
  chips: readonly [string, string, string];
  swatches: readonly [BuildSwatchSpec, BuildSwatchSpec, BuildSwatchSpec];
  codeFilename: string;
  codeLines: readonly BuildCodeLine[];
  steps: readonly [
    BuildPhaseStep,
    BuildPhaseStep,
    BuildPhaseStep,
    BuildPhaseStep,
    BuildPhaseStep,
    BuildPhaseStep,
    BuildPhaseStep,
    BuildPhaseStep,
  ];
}

export const BUILD_SPEC: BuildSpec = {
  subtitle: "From a node to production.",
  ariaLabel: "From a node to production.",
  logoText: "hasib",
  navItems: ["Canvas", "API", "Cloud"],
  headingLines: ["Ship the", "whole system."],
  typoSpec: "Bricolage Grotesque · 120 fps",
  leadLines: [
    "React Flow canvases, streaming AI agents,",
    "multi-tenant NestJS backends, and Kubernetes",
    "delivery, built end to end by one engineer.",
  ],
  secondaryBtnLabel: "Inspect system",
  urlText: "app.muttakin.com",
  chips: ["120 fps", "7 K8s svcs", "AA"],
  swatches: [
    { label: "Frontend", sub: "120fps UI", fill: "var(--ink)" },
    { label: "Backend", sub: "NestJS · PG", fill: "var(--paper-2)", stroke: "var(--line)" },
    { label: "Cloud", sub: "K8s · Helm", fill: "var(--accent)" },
  ],
  codeFilename: "PIPELINE.TS",
  codeLines: [
    {
      num: "1",
      tokens: [
        { text: "@TenantScoped()", tone: "tag" },
        { text: " // db-per-tenant PG", tone: "dim" },
      ],
    },
    {
      num: "2",
      tokens: [
        { text: "export async function ", tone: "dim" },
        { text: "runGraph", tone: "tag" },
        { text: "(ctx: FlowCtx) {", tone: "plain" },
      ],
    },
    {
      num: "3",
      tokens: [
        { text: "  const ", tone: "dim" },
        { text: "dag", tone: "attr" },
        { text: " = reactFlow.resolve(ctx.nodes);", tone: "plain" },
      ],
    },
    {
      num: "4",
      tokens: [
        { text: "  const ", tone: "dim" },
        { text: "seq", tone: "attr" },
        { text: " = await redis.eval(ATOMIC_QUEUE);", tone: "plain" },
      ],
    },
    {
      num: "5",
      tokens: [
        { text: "  for await (const ", tone: "dim" },
        { text: "ev", tone: "attr" },
        { text: " of agent.stream(dag)) {", tone: "plain" },
      ],
    },
    {
      num: "6",
      tokens: [
        { text: "    sse.emit(", tone: "plain" },
        { text: '"node:tick"', tone: "str" },
        { text: ", { seq, fps: 120 });", tone: "plain" },
      ],
    },
    {
      num: "7",
      tokens: [{ text: "  }", tone: "plain" }],
    },
    {
      num: "8",
      tokens: [
        { text: "  return ", tone: "dim" },
        { text: "<Button", tone: "tag" },
        { text: " href=", tone: "attr" },
        { text: '"/start-project"', tone: "str" },
        { text: " />;", tone: "tag" },
      ],
    },
    {
      num: "9",
      tokens: [{ text: "// Helm · SOPS · Traefik · Stripe", tone: "dim" }],
    },
  ],
  steps: [
    {
      title: "A coordinate.",
      body: "Every system starts with one origin point, orthogonal guides, and a measured frame.",
    },
    {
      title: "A grid.",
      body: "Twelve columns, snap guides, and a browser shell lock the viewport into a clean layout.",
    },
    {
      title: "A graph.",
      body: "React Flow nodes, typed ports, and Bézier edges map the interface directly to backend state.",
    },
    {
      title: "An interface.",
      body: "Real variable typography replaces placeholders while the canvas holds steady at 120 fps.",
    },
    {
      title: "A system.",
      body: "Frontend, NestJS APIs, tenant PostgreSQL, and Kubernetes connect into one live topology.",
    },
    {
      title: "A backend.",
      body: "Typed NestJS services, database-per-tenant Postgres, Redis Lua queues, and SSE streams.",
    },
    {
      title: "In the cloud.",
      body: "Seven microservices deployed with Docker, Helm, SOPS, and Traefik. Fast and reconciled.",
    },
    {
      title: "Your turn.",
      body: "Everything you just saw lives behind this one button. Press it, and let’s build yours.",
    },
  ],
};
