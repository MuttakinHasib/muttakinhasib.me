export const profile = {
  name: "Muttakin Islam Hasib",
  shortName: "Muttakin Hasib",
  wordmark: "hasib",
  title: "Senior Full Stack Engineer",
  experience: "7+ years",
  location: "Dhaka, Bangladesh",
  timezone: "GMT+6",
  availability: "Open to remote roles and select builds",
  email: "muttakinislamhasib@gmail.com",
  github: "https://github.com/MuttakinHasib",
  linkedin: "https://linkedin.com/in/muttakinhasib",
  resume: "/Muttakin_Islam_Hasib_Resume.pdf",
  heroIntro:
    "Senior Full Stack Engineer from Dhaka. One person, both sides: interactive craft and backend systems.",
  description:
    "Senior Full Stack Engineer with 7+ years building AI products, node-based workflow editors, and multi-tenant SaaS with TypeScript, React, Next.js, and NestJS.",
  teams: [
    { place: "United States", companies: "ImagineArt, BeWeddy" },
    { place: "Singapore", companies: "Hashmato" },
    { place: "France", companies: "cocoding.ai" },
    { place: "Vietnam", companies: "iGOT.ai" },
  ],
} as const;

export const bioIntro = [
  "I’m a senior full stack engineer in Dhaka, Bangladesh. For more than seven years I’ve worked on products where the difficult part hides behind the interface.",
  "Workflow editors with dozens of node types. AI tools that have to respond while a model is still working. Multi-tenant backends where every tenant brings its own payment provider. I like these problems because the frontend and the backend can’t be solved separately.",
  "I take features from the first idea to production: rendering performance in the browser, the API behind it, the database, and the pipeline that ships it. I’ve done that remotely with teams in the US, Singapore, France, and Vietnam, and as an engineering manager leading seven engineers at iGOT.ai.",
] as const;

export const bioAbout = [
  "I’m Muttakin Islam Hasib, a senior full stack engineer based in Dhaka, Bangladesh, open to remote roles and select product builds.",
  "Since 2018 I’ve built products where the difficult part sits behind the interface: node-based workflow editors, AI image and video tools, browser IDEs, AI agent platforms, and multi-tenant SaaS backends with payments and partner integrations.",
  "I enjoy the problems where frontend and backend can’t be solved separately. A graph editor needs an execution engine that agrees with it. An AI tool needs an interface that stays responsive while a model works. A point-of-sale system needs every tenant’s money to reconcile.",
  "I’ve shipped that kind of work remotely with teams in the US, Singapore, France, and Vietnam, and led a team of seven engineers as an engineering manager at iGOT.ai.",
] as const;

export const contactLinks = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "LinkedIn", value: "linkedin.com/in/muttakinhasib", href: profile.linkedin },
  { label: "GitHub", value: "github.com/MuttakinHasib", href: profile.github },
  { label: "Resume (PDF)", value: "Muttakin_Islam_Hasib_Resume.pdf", href: profile.resume },
] as const;

export interface CraftStory {
  id: "frame-budget" | "batched-query" | "sse-timeline";
  index: string;
  tag: string;
  title: string;
  body: string;
  href: string;
  linkLabel: string;
}

export const craftStories: CraftStory[] = [
  {
    id: "frame-budget",
    index: "01",
    tag: "ImagineArt · 120 Hz",
    title: "Eight milliseconds per frame.",
    body: "On a 120 Hz display, every frame has 8.3 milliseconds before motion visibly stutters. Zoom-tiered media loading and identity memoization kept 10k-node workflows smooth enough to feel native.",
    href: "/notes/8-3ms-frame-budget",
    linkLabel: "Read the 8.3 ms note",
  },
  {
    id: "batched-query",
    index: "02",
    tag: "Hashmato · Multi-tenant",
    title: "One query instead of hundreds.",
    body: "In a multi-tenant POS, per-item pricing overrides quietly turn a catalog page into an N+1 storm. Moving resolution to a single set-based PostgreSQL lookup cut latency without weakening tenant isolation.",
    href: "/notes/n-plus-1-pricing-query",
    linkLabel: "Read the pricing query note",
  },
  {
    id: "sse-timeline",
    index: "03",
    tag: "cocoding.ai · AI UX",
    title: "A timeline instead of a spinner.",
    body: "When an AI agent writes files and runs commands, a spinning circle hides whether anything is working. Streaming structured SSE events into a live timeline turns waiting into legible progress.",
    href: "/notes/timeline-not-a-spinner",
    linkLabel: "Read the SSE timeline note",
  },
];

export interface Principle {
  index: string;
  title: string;
  body: string;
}

export const principles: Principle[] = [
  {
    index: "01",
    title: "Own it end to end.",
    body: "From canvas pointer physics and React render budgets down to database-per-tenant transactions and Kubernetes delivery.",
  },
  {
    index: "02",
    title: "Treat performance as design.",
    body: "An 8.3ms frame budget, zoom-tiered media loading, and batched queries are felt directly as craft in the product.",
  },
  {
    index: "03",
    title: "Make complex systems legible.",
    body: "Graph planners, SSE agent timelines, and clear payment adapters turn opaque backend work into interfaces people trust.",
  },
  {
    index: "04",
    title: "Lead by raising the floor.",
    body: "Shared component systems, containerized CI/CD, pre-commit quality gates, and hands-on mentoring across seven engineers.",
  },
];

export interface MilestoneStamp {
  value: string;
  label: string;
  context: string;
}

export const milestoneStamps: MilestoneStamp[] = [
  { value: "7+ YRS", label: "Fullstack", context: "Production frontend, backend & infra since 2018" },
  { value: "120 FPS", label: "Canvas", context: "10k-node GPU workflow studio at ImagineArt" },
  { value: "7 K8S", label: "Services", context: "Multi-tenant Postgres, 4 payment gateways & K8s at Hashmato" },
  { value: "AI IDE", label: "Owned", context: "Built entire cocoding.ai frontend: Monaco, xterm.js & SSE" },
  { value: "7 ENGS", label: "EM Lead", context: "Managed 7 engineers across 5 AI & Web3 products at iGOT.ai" },
];
