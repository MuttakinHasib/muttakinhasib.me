import type { CaseStudySlug } from "./case-studies";

export type NoteSlug =
  | "8-3ms-frame-budget"
  | "n-plus-1-pricing-query"
  | "timeline-not-a-spinner";

export interface NoteEntry {
  slug: NoteSlug;
  index: string;
  cropLabel: string;
  category: string;
  dateLabel: string;
  readTime: string;
  title: string;
  summary: string;
  relatedCaseStudy: CaseStudySlug;
  takeaways: string[];
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const notes: NoteEntry[] = [
  {
    slug: "8-3ms-frame-budget",
    index: "01",
    cropLabel: "01 · 4:3",
    category: "Rendering",
    dateLabel: "ImagineArt · 2026",
    readTime: "4 min read",
    title: "The 8.3ms frame budget",
    summary:
      "How zoom-tiered media loading across 6 resolution buckets and identity memoization kept a media-heavy workflow canvas at 120 fps.",
    relatedCaseStudy: "app-builder",
    takeaways: [
      "At 120 Hz, each frame has 8.33 ms before panning drops behind the pointer.",
      "Re-render media nodes only when zoom crosses a discrete resolution bucket—never per frame.",
      "Memoize node trees on data identity so panning leaves DOM and texture uploads untouched.",
    ],
    sections: [
      {
        heading: "Why full-resolution nodes stall the canvas",
        paragraphs: [
          "On ImagineArt Workflows, every node on the graph can display generated images or looping video clips. When dozens of nodes sit on one board, decoding full-resolution assets at zoomed-out scales saturates memory bandwidth and stalls React reconciliation.",
          "Panning feels crisp only when each frame finishes within 8.3 ms on a 120 Hz display. Any texture decode or prop churn inside the viewport transform loop breaks that illusion immediately.",
        ],
      },
      {
        heading: "Six discrete resolution tiers",
        paragraphs: [
          "Instead of reacting continuously to zoom floats, image, video, and import nodes map zoom into 6 discrete resolution buckets. Zooming smoothly inside a bucket scales on the GPU compositor without swapping assets or re-rendering the React node subtree.",
          "Combined with data-identity memoization across shared node toolbars and results carousels, canvas rendering improved by roughly 20%, sustaining 120 fps (8.3 ms median, 9.3 ms p95 once cached).",
        ],
      },
    ],
  },
  {
    slug: "n-plus-1-pricing-query",
    index: "02",
    cropLabel: "02 · 4:3",
    category: "Backend",
    dateLabel: "Hashmato · 2026",
    readTime: "4 min read",
    title: "The N+1 pricing query",
    summary:
      "Replacing per-item override lookups in a multi-tenant POS pricing engine with one batched PostgreSQL query per page.",
    relatedCaseStudy: "hashmato",
    takeaways: [
      "Context pricing depends on brand, location, sales channel, and tenant timezone schedules simultaneously.",
      "Looping per catalog item turns a 40-item menu page into 41 round trips against tenant Postgres.",
      "Batching all item IDs into one contextual lookup query cuts page resolution down to 1 query.",
    ],
    sections: [
      {
        heading: "When every item depends on four dimensions",
        paragraphs: [
          "In a multi-tenant hospitality POS, an item does not have a single price. Its price shifts by brand, outlet location, ordering channel, and active schedule in the tenant’s local timezone.",
          "The first version of Hashmato’s pricing engine evaluated context rules cleanly per item—which meant loading a catalog page issued an individual override query for every item on screen.",
        ],
      },
      {
        heading: "Batching overrides per page",
        paragraphs: [
          "By collecting the page’s item IDs and resolving active brand, location, channel, and timezone rules in a single set-based PostgreSQL query, the N+1 disappeared completely without changing the pricing contract exposed to the 30+ domain modules.",
          "Behind database-per-tenant connections, keeping query count flat per page kept checkout and menu reads predictable across properties.",
        ],
      },
    ],
  },
  {
    slug: "timeline-not-a-spinner",
    index: "03",
    cropLabel: "03 · 4:3",
    category: "AI UX",
    dateLabel: "cocoding.ai · 2025",
    readTime: "5 min read",
    title: "The timeline instead of a spinner",
    summary:
      "Streaming multi-agent output over SSE into an ordered timeline while animating the live activity preview before an app boots.",
    relatedCaseStudy: "cocoding",
    takeaways: [
      "A blank spinner during a 45-second multi-agent run reads like a crashed process.",
      "Streaming specialist agent blocks, file groups, and Bash steps over SSE turns wait time into inspectable progress.",
      "Pairing the timeline with an animated empty-preview stage bridges the gap until the Kubernetes pod serves HTTP.",
    ],
    sections: [
      {
        heading: "Remote execution needs visible structure",
        paragraphs: [
          "In cocoding.ai, turning a natural-language prompt into a full-stack SaaS application takes real backend work: specialist agents plan files, write code, run installs inside a Kubernetes pod, and boot a dev server.",
          "Showing a spinner until the final preview URL responds leaves engineers staring at an empty pane with no idea whether an agent is writing components or stuck on a build error.",
        ],
      },
      {
        heading: "Ordering the stream into legible blocks",
        paragraphs: [
          "We structured the SSE stream into discrete timeline blocks: each specialist agent announces its instructions, followed by grouped file operations and live Bash commands as they execute.",
          "Meanwhile, the preview frame animates the current step in progress—code typing into the active file or terminal output—above status lines like “Crafting interface: Creating TodoList.tsx component”, backed by a unified 4-channel WebSocket service with token refresh and tab-focus recovery.",
        ],
      },
    ],
  },
];

export function getNote(slug: string): NoteEntry | undefined {
  return notes.find((note) => note.slug === slug);
}
