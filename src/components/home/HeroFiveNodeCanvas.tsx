"use client";

import React, { useCallback, useEffect } from "react";
import Link from "next/link";
import {
  ReactFlow,
  ReactFlowProvider,
  Handle,
  Position,
  BaseEdge,
  getBezierPath,
  Panel,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type CoordinateExtent,
  type Node,
  type Edge,
  type Connection,
  type NodeProps,
  type EdgeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { playSound } from "@/lib/sound";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { useModifierWheelZoom } from "@/hooks/useModifierWheelZoom";
import { useCoarsePointer } from "@/hooks/useCoarsePointer";

interface DisciplineNodeSpec {
  id: string;
  rollIdx: number;
  index: string;
  discipline: string;
  project: string;
  company: string;
  metric: string;
  metricSub: string;
  tags: [string, string];
  href: string;
  accent: string;
  bars: number[];
  hasTarget: boolean;
  hasSource: boolean;
}

const SPECS: DisciplineNodeSpec[] = [
  {
    id: "n-ai",
    rollIdx: 0,
    index: "01",
    discipline: "AI products",
    project: "App Builder",
    company: "ImagineArt",
    metric: "100M+ users",
    metricSub: "Web and mobile scale",
    tags: ["React Flow", "Graph Planner"],
    href: "/work/app-builder",
    accent: "#7ccf4d",
    bars: [52, 70, 86, 66, 94, 84],
    hasTarget: false,
    hasSource: true,
  },
  {
    id: "n-saas",
    rollIdx: 1,
    index: "02",
    discipline: "SaaS platforms",
    project: "Hashmato Cloud POS",
    company: "Singapore",
    metric: "30+ modules",
    metricSub: "Database-per-tenant SQL",
    tags: ["NestJS", "PostgreSQL"],
    href: "/work/hashmato",
    accent: "#e89a3c",
    bars: [60, 76, 68, 92, 82, 95],
    hasTarget: false,
    hasSource: true,
  },
  {
    id: "n-editors",
    rollIdx: 2,
    index: "03",
    discipline: "Workflow editors",
    project: "Workflows & Compositor",
    company: "ImagineArt",
    metric: "10k+ GPU nodes",
    metricSub: "120 fps · 6-tier LOD",
    tags: ["PixiJS", "Konva"],
    href: "/work/generative-fill",
    accent: "#ec5b93",
    bars: [48, 84, 92, 76, 96, 88],
    hasTarget: true,
    hasSource: true,
  },
  {
    id: "n-backend",
    rollIdx: 3,
    index: "04",
    discipline: "Backend systems",
    project: "Pricing & Payments",
    company: "Hashmato",
    metric: "1 query / page",
    metricSub: "Batched SQL & Redis Lua",
    tags: ["Node.js", "BullMQ"],
    href: "/work/hashmato",
    accent: "#8b6cf6",
    bars: [68, 62, 86, 94, 80, 95],
    hasTarget: true,
    hasSource: true,
  },
  {
    id: "n-ide",
    rollIdx: 4,
    index: "05",
    discipline: "Browser IDEs",
    project: "cocoding.ai",
    company: "France",
    metric: "+80% web perf",
    metricSub: "100 SEO & Accessibility",
    tags: ["Monaco", "WebSockets"],
    href: "/work/cocoding",
    accent: "#4d8bf5",
    bars: [58, 86, 94, 88, 96, 98],
    hasTarget: true,
    hasSource: false,
  },
];

const SPEC_MAP = Object.fromEntries(SPECS.map((s) => [s.id, s])) as Record<
  string,
  DisciplineNodeSpec
>;

type FiveNodeData = {
  specId: string;
  activeIdx: number;
  onActivate: (idx: number) => void;
};

type FiveEdgeData = {
  lit: boolean;
  accent: string;
  animatePacket: boolean;
};

function DisciplineCardNode({ data, selected }: NodeProps<Node<FiveNodeData>>) {
  const spec = SPEC_MAP[data.specId];
  const isActive = Boolean(selected) || data.activeIdx === spec.rollIdx;

  return (
    <div
      onClick={() => data.onActivate(spec.rollIdx)}
      style={{
        borderColor: isActive ? spec.accent : undefined,
      }}
      className={`w-[244px] cursor-grab rounded-[14px] border bg-[var(--paper)] p-3.5 text-left text-[var(--ink)] transition-[border-color,box-shadow,opacity,transform] duration-200 ease-out active:cursor-grabbing ${
        isActive
          ? "opacity-100 shadow-[0_2px_6px_rgba(18,18,20,0.06),0_18px_38px_-18px_rgba(18,18,20,0.24)]"
          : "border-[var(--line)] opacity-85 shadow-[0_1px_3px_rgba(18,18,20,0.04),0_10px_24px_-16px_rgba(18,18,20,0.14)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 motion-reduce:hover:translate-y-0"
      }`}
    >
      {spec.hasTarget && (
        <Handle
          type="target"
          position={Position.Left}
          className="!h-2.5 !w-2.5 !border-2 !border-[var(--paper)]"
          style={{ backgroundColor: isActive ? spec.accent : "var(--ink)" }}
        />
      )}

      {/* Top row: dot + index + discipline / company */}
      <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] text-[var(--steel)]">
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: spec.accent }}
          />
          <span className="truncate">
            {spec.index} · {spec.discipline}
          </span>
        </span>
        <span className="shrink-0">{spec.company}</span>
      </div>

      {/* Project title (keyboard-accessible focus target for node selection) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          data.onActivate(spec.rollIdx);
        }}
        aria-pressed={isActive}
        className="pressable mt-2 block w-full cursor-pointer rounded-[4px] text-left font-display text-[16px] font-semibold leading-tight tracking-tight text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
      >
        {spec.project}
      </button>

      {/* Recessed concentric metric tile (outer 14px -> inner 8px with 6px/14px inset) */}
      <div className="mt-2.5 flex items-end justify-between gap-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--paper-2)]/70 px-2.5 py-2">
        <div className="min-w-0">
          <div className="font-display text-[14.5px] font-semibold leading-none text-[var(--ink)] tabular-nums">
            {spec.metric}
          </div>
          <div className="mt-1 truncate font-mono text-[9px] text-[var(--steel)]">
            {spec.metricSub}
          </div>
        </div>
        <div className="flex h-6 w-14 shrink-0 items-end gap-0.5">
          {spec.bars.map((pct, i) => (
            <span
              key={i}
              style={{
                height: `${pct}%`,
                backgroundColor: spec.accent,
                opacity: isActive ? 0.55 + i * 0.08 : 0.32 + i * 0.06,
              }}
              className="flex-1 rounded-[1.5px] transition-opacity duration-200"
            />
          ))}
        </div>
      </div>

      {/* Tags + Case study link */}
      <div className="nodrag nopan mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {spec.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-[5px] border border-[var(--line)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--ink-2)]"
            >
              {tag}
            </span>
          ))}
        </div>
        <Link
          href={spec.href}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Read ${spec.project} case study`}
          className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[9.5px] font-medium text-[var(--ink)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent-deep)] hover:decoration-[var(--accent)]"
        >
          <span>Case study</span>
          <ArrowUpRightIcon size={10} />
        </Link>
      </div>

      {spec.hasSource && (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-2.5 !w-2.5 !border-2 !border-[var(--paper)]"
          style={{ backgroundColor: isActive ? spec.accent : "var(--ink)" }}
        />
      )}
    </div>
  );
}

function CleanFiveEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<Edge<FiveEdgeData>>) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const lit = data?.lit ?? false;
  const accent = data?.accent ?? "var(--accent)";
  const animatePacket = data?.animatePacket ?? false;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: lit ? accent : "var(--ink)",
          strokeOpacity: lit ? 0.88 : 0.2,
          strokeWidth: lit ? 1.85 : 1.2,
        }}
      />
      {lit && animatePacket && (
        <circle r="3" fill={accent}>
          <animateMotion dur="1.45s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
}

const nodeTypes = {
  disciplineCard: DisciplineCardNode,
};

const edgeTypes = {
  cleanFiveEdge: CleanFiveEdge,
};

// Sweeping top-left -> center -> bottom-right diagonal cascade (zero crossing wires)
const INITIAL_POSITIONS: Record<string, { x: number; y: number }> = {
  "n-ai": { x: 28, y: 0 },
  "n-saas": { x: 0, y: 230 },
  "n-editors": { x: 322, y: 124 },
  "n-backend": { x: 294, y: 350 },
  "n-ide": { x: 594, y: 274 },
};

const FIT_VIEW_OPTIONS = { padding: 0.05, maxZoom: 1.06 };

// Keeps every dragged node strictly inside the open Hero canvas stage
const STAGE_EXTENT: CoordinateExtent = [
  [0, -24],
  [844, 550],
];

function buildInitialNodes(): Node<FiveNodeData>[] {
  const noop = () => {};
  return SPECS.map((s) => ({
    id: s.id,
    type: "disciplineCard",
    position: INITIAL_POSITIONS[s.id],
    data: { specId: s.id, activeIdx: 0, onActivate: noop },
  }));
}

function buildInitialEdges(): Edge<FiveEdgeData>[] {
  return [
    {
      id: "e-ai-editors",
      source: "n-ai",
      target: "n-editors",
      type: "cleanFiveEdge",
      data: { lit: true, accent: "#7ccf4d", animatePacket: true },
    },
    {
      id: "e-saas-backend",
      source: "n-saas",
      target: "n-backend",
      type: "cleanFiveEdge",
      data: { lit: false, accent: "#e89a3c", animatePacket: false },
    },
    {
      id: "e-editors-ide",
      source: "n-editors",
      target: "n-ide",
      type: "cleanFiveEdge",
      data: { lit: false, accent: "#ec5b93", animatePacket: false },
    },
    {
      id: "e-backend-ide",
      source: "n-backend",
      target: "n-ide",
      type: "cleanFiveEdge",
      data: { lit: false, accent: "#8b6cf6", animatePacket: false },
    },
  ];
}

interface HeroFiveNodeCanvasProps {
  activeIndex: number;
  onSelectIndex?: (idx: number) => void;
}

function FiveNodeInner({ activeIndex, onSelectIndex }: HeroFiveNodeCanvasProps) {
  const { fitView } = useReactFlow();
  const canvasWrapRef = React.useRef<HTMLDivElement | null>(null);
  useModifierWheelZoom({ containerRef: canvasWrapRef, minZoom: 0.25, maxZoom: 1.15 });
  const { prefersReducedMotion, unlockDiscovery } = usePortfolio();

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<FiveNodeData>>(buildInitialNodes());
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge<FiveEdgeData>>(buildInitialEdges());
  const isTouchDevice = useCoarsePointer();

  const handleActivate = useCallback(
    (idx: number) => {
      onSelectIndex?.(idx);
      playSound("tick");
    },
    [onSelectIndex]
  );

  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => fitView(FIT_VIEW_OPTIONS));
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [fitView]);

  // Sync active WordRoll index into node highlights and connected edges
  useEffect(() => {
    const activeNodeId = SPECS[activeIndex % SPECS.length]?.id ?? "n-ai";
    const activeAccent = SPEC_MAP[activeNodeId]?.accent ?? "var(--accent)";

    setNodes((prev) =>
      prev.map((n) => ({
        ...n,
        data: {
          ...n.data,
          activeIdx: activeIndex % SPECS.length,
          onActivate: handleActivate,
        },
      }))
    );

    setEdges((prev) =>
      prev.map((e) => {
        const connected =
          e.source === activeNodeId || e.target === activeNodeId || e.id.startsWith("custom-");
        return {
          ...e,
          data: {
            ...e.data,
            lit: connected,
            accent: connected ? activeAccent : "var(--ink)",
            animatePacket: !prefersReducedMotion,
          },
        };
      })
    );
  }, [activeIndex, handleActivate, prefersReducedMotion, setEdges, setNodes]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            id: `custom-${connection.source}-${connection.target}-${Date.now()}`,
            type: "cleanFiveEdge",
            data: { lit: true, accent: "var(--accent)", animatePacket: !prefersReducedMotion },
          },
          eds
        )
      );
      playSound("burst");
      unlockDiscovery("loupe");
    },
    [prefersReducedMotion, setEdges, unlockDiscovery]
  );

  const resetLayout = () => {
    setNodes((prev) =>
      prev.map((n) => ({
        ...n,
        position: INITIAL_POSITIONS[n.id] ?? n.position,
      }))
    );
    setEdges(buildInitialEdges());
    playSound("tick");
    window.requestAnimationFrame(() => fitView({ ...FIT_VIEW_OPTIONS, duration: 260 }));
  };

  return (
    <div
      ref={canvasWrapRef}
      data-no-lens="true"
      data-x="ReactFlow"
      data-note="Unboxed 5-node @xyflow/react v13 canvas synced with the rolling Hero headline."
      className="hero-flow-surface relative h-[270px] w-full bg-transparent sm:h-[440px] lg:h-[600px]"
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStop={() => unlockDiscovery("loupe")}
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        nodeExtent={STAGE_EXTENT}
        translateExtent={STAGE_EXTENT}
        minZoom={0.25}
        maxZoom={1.15}
        zoomOnScroll={false}
        panOnScroll={false}
        zoomOnPinch={!isTouchDevice}
        zoomOnDoubleClick={false}
        panOnDrag={false}
        nodesDraggable={!isTouchDevice}
        nodesConnectable={!isTouchDevice}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        {!isTouchDevice && (
          <Panel position="top-right" className="!m-0 flex items-center gap-2">
            <span className="pointer-events-none hidden font-hand text-base font-semibold text-[var(--accent-deep)] sm:inline">
              Drag any node or connect a port.
            </span>
            <button
              type="button"
              onClick={resetLayout}
              className="pressable min-h-[32px] cursor-pointer rounded-full border border-[var(--line)] bg-[var(--paper)]/90 px-3 py-1 font-mono text-[10px] text-[var(--steel)] backdrop-blur-sm [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/40 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
            >
              Reset
            </button>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export function HeroFiveNodeCanvas(props: HeroFiveNodeCanvasProps) {
  return (
    <ReactFlowProvider>
      <FiveNodeInner {...props} />
    </ReactFlowProvider>
  );
}
