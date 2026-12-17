"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  type Node,
  type Edge,
  type Connection,
  type NodeProps,
  type EdgeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { playSound } from "@/lib/sound";
import { useModifierWheelZoom } from "@/hooks/useModifierWheelZoom";

type CapId = "cap-interactive" | "cap-ai" | "cap-fullstack" | "cap-platform";
type ProjId = "proj-app-builder" | "proj-genfill" | "proj-cocoding" | "proj-hashmato" | "proj-igot";
type SelectableId = "output" | CapId | ProjId;

interface CapabilitySpec {
  id: CapId;
  title: string;
  count: string;
  summary: string;
  projects: ProjId[];
  metric: string;
  metricLabel: string;
  tags: string[];
}

interface ProjectSpec {
  id: ProjId;
  title: string;
  company: string;
  stripe: string;
  summary: string;
  metric: string;
  metricLabel: string;
  tags: string[];
  href: string;
}

const CAPABILITIES: Record<CapId, CapabilitySpec> = {
  "cap-interactive": {
    id: "cap-interactive",
    title: "Interactive systems",
    count: "3 projects",
    summary: "Node-based editors, canvas physics, and browser IDEs tuned for 120fps.",
    projects: ["proj-app-builder", "proj-genfill", "proj-cocoding"],
    metric: "120 fps",
    metricLabel: "Canvas pan and zoom",
    tags: ["React Flow", "Konva", "Monaco"],
  },
  "cap-ai": {
    id: "cap-ai",
    title: "AI products",
    count: "4 projects",
    summary: "Workflow app builders, generative image tools, and multi-agent RAG pipelines.",
    projects: ["proj-app-builder", "proj-genfill", "proj-cocoding", "proj-igot"],
    metric: "100M+",
    metricLabel: "ImagineArt platform users",
    tags: ["LLM Workflows", "SSE", "RAG"],
  },
  "cap-fullstack": {
    id: "cap-fullstack",
    title: "Full-stack engineering",
    count: "3 projects",
    summary: "End-to-end features across Next.js, NestJS, PostgreSQL, Redis, and WebSockets.",
    projects: ["proj-cocoding", "proj-hashmato", "proj-igot"],
    metric: "+80%",
    metricLabel: "Web performance gain",
    tags: ["TypeScript", "Next.js", "NestJS"],
  },
  "cap-platform": {
    id: "cap-platform",
    title: "Platform and scale",
    count: "3 projects",
    summary: "Multi-tenant databases, payment adapters, Kubernetes delivery, and team leadership.",
    projects: ["proj-cocoding", "proj-hashmato", "proj-igot"],
    metric: "30+",
    metricLabel: "Tenant domain modules",
    tags: ["PostgreSQL", "Kubernetes", "Redis"],
  },
};

const PROJECTS: Record<ProjId, ProjectSpec> = {
  "proj-app-builder": {
    id: "proj-app-builder",
    title: "App Builder",
    company: "ImagineArt",
    stripe: "#7ccf4d",
    summary: "Turns any node selection on the workflow canvas into a publishable AI app.",
    metric: "~20%",
    metricLabel: "Faster canvas rendering",
    tags: ["React Flow", "Graph Planner", "6 LOD tiers"],
    href: "/work/app-builder",
  },
  "proj-genfill": {
    id: "proj-genfill",
    title: "Generative Fill",
    company: "ImagineArt",
    stripe: "#ec5b93",
    summary: "Inpainting, outpainting, and a Konva multi-layer compositor with smart guides.",
    metric: "45+",
    metricLabel: "Node types on shared toolbar",
    tags: ["Konva", "Inpainting", "Optimistic UI"],
    href: "/work/generative-fill",
  },
  "proj-cocoding": {
    id: "proj-cocoding",
    title: "cocoding.ai",
    company: "France",
    stripe: "#4d8bf5",
    summary: "Browser IDE with Monaco, xterm.js pods, SSE agent timeline, and 16 locales.",
    metric: "100",
    metricLabel: "Lighthouse SEO and A11y",
    tags: ["Monaco", "WebSockets", "ELK.js"],
    href: "/work/cocoding",
  },
  "proj-hashmato": {
    id: "proj-hashmato",
    title: "Hashmato",
    company: "Singapore",
    stripe: "#e89a3c",
    summary: "Multi-tenant cloud POS with 4 payment gateways, delivery sync, and batched pricing.",
    metric: "1 query",
    metricLabel: "Per page for price overrides",
    tags: ["NestJS", "PostgreSQL", "BullMQ"],
    href: "/work/hashmato",
  },
  "proj-igot": {
    id: "proj-igot",
    title: "iGOT.ai",
    company: "Vietnam",
    stripe: "#8b6cf6",
    summary: "No-code AI agent DAG builder in React Flow and engineering lead for 7 developers.",
    metric: "7 devs",
    metricLabel: "Across 5 AI and Web3 products",
    tags: ["React Flow", "FastAPI", "RAG"],
    href: "/work/igot",
  },
};

const CAP_IDS = Object.keys(CAPABILITIES) as CapId[];
const PROJ_IDS = Object.keys(PROJECTS) as ProjId[];

type TraceNodeData = {
  id: SelectableId;
  selectedId: SelectableId;
  lit: boolean;
  onSelect: (id: SelectableId) => void;
};

type TraceEdgeData = {
  lit: boolean;
  animatePacket: boolean;
};

const BASE_NODE_SHADOW =
  "shadow-[0_1px_3px_rgba(18,18,20,0.05),0_10px_24px_-16px_rgba(18,18,20,0.16)]";

function CapabilityNode({ data }: NodeProps<Node<TraceNodeData>>) {
  const cap = CAPABILITIES[data.id as CapId];
  const isSelected = data.selectedId === cap.id;
  const dimmed = data.selectedId !== "output" && !data.lit;

  return (
    <button
      type="button"
      onClick={() => data.onSelect(cap.id)}
      className={`pressable w-[178px] cursor-pointer rounded-[10px] border bg-[var(--paper)] px-3 py-2.5 text-left text-[var(--ink)] transition-[border-color,opacity,box-shadow] duration-200 ${BASE_NODE_SHADOW} ${
        isSelected
          ? "border-[var(--accent)] shadow-[0_0_0_1px_var(--accent),0_14px_28px_-16px_rgba(255,62,62,0.35)]"
          : data.lit && data.selectedId !== "output"
          ? "border-[var(--ink)]/55"
          : "border-[var(--line)] hover:border-[var(--ink)]/45"
      } ${dimmed ? "opacity-35" : "opacity-100"}`}
    >
      <div className="flex items-center justify-between font-mono text-[9.5px] text-[var(--steel)]">
        <span>capability</span>
        <span>{cap.count}</span>
      </div>
      <div className="mt-1 font-display text-[13.5px] font-semibold leading-tight text-[var(--ink)]">
        {cap.title}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-[1.5px] !border-[var(--ink)] !bg-[var(--paper)]"
        style={
          isSelected || (data.lit && data.selectedId !== "output")
            ? { borderColor: "var(--accent)", background: "var(--accent)" }
            : undefined
        }
      />
    </button>
  );
}

function ProjectNode({ data }: NodeProps<Node<TraceNodeData>>) {
  const proj = PROJECTS[data.id as ProjId];
  const isSelected = data.selectedId === proj.id;
  const dimmed = data.selectedId !== "output" && !data.lit;

  return (
    <button
      type="button"
      onClick={() => data.onSelect(proj.id)}
      className={`pressable relative w-[182px] cursor-pointer overflow-hidden rounded-[10px] border bg-[var(--paper)] py-2.5 pr-3 pl-4 text-left text-[var(--ink)] transition-[border-color,opacity,box-shadow] duration-200 ${BASE_NODE_SHADOW} ${
        isSelected
          ? "border-[var(--accent)] shadow-[0_0_0_1px_var(--accent),0_14px_28px_-16px_rgba(255,62,62,0.35)]"
          : data.lit && data.selectedId !== "output"
          ? "border-[var(--ink)]/55"
          : "border-[var(--line)] hover:border-[var(--ink)]/45"
      } ${dimmed ? "opacity-35" : "opacity-100"}`}
    >
      {/* Left accent stripe */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[3.5px]"
        style={{ backgroundColor: proj.stripe }}
      />
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-[1.5px] !border-[var(--ink)] !bg-[var(--paper)]"
        style={
          isSelected || (data.lit && data.selectedId !== "output")
            ? { borderColor: "var(--accent)", background: "var(--accent)" }
            : undefined
        }
      />
      <div className="flex items-center justify-between font-mono text-[9.5px] text-[var(--steel)]">
        <span>project</span>
        <span>{proj.company}</span>
      </div>
      <div className="mt-1 font-display text-[13.5px] font-semibold leading-tight text-[var(--ink)]">
        {proj.title}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-[1.5px] !border-[var(--ink)] !bg-[var(--paper)]"
        style={
          isSelected || (data.lit && data.selectedId !== "output")
            ? { borderColor: "var(--accent)", background: "var(--accent)" }
            : undefined
        }
      />
    </button>
  );
}

function OutputTraceNode({ data }: NodeProps<Node<TraceNodeData>>) {
  const selectedId = data.selectedId;
  const isCap = selectedId.startsWith("cap-");
  const isProj = selectedId.startsWith("proj-");

  const cap = isCap ? CAPABILITIES[selectedId as CapId] : null;
  const proj = isProj ? PROJECTS[selectedId as ProjId] : null;

  const heading = proj ? proj.title : cap ? cap.title : "Muttakin Islam Hasib";
  const badge = proj ? proj.company : cap ? cap.count : "trace(hasib)";
  const summary = proj
    ? proj.summary
    : cap
    ? cap.summary
    : "Based in Dhaka, GMT+6, and open to remote roles. Click any capability or project to trace its stack.";
  const tags = proj
    ? proj.tags
    : cap
    ? cap.tags
    : ["React Flow", "TypeScript", "Next.js", "NestJS"];
  const metric = proj ? proj.metric : cap ? cap.metric : "7+ years";
  const metricLabel = proj
    ? proj.metricLabel
    : cap
    ? cap.metricLabel
    : "Shipping production software";
  const linkHref = proj ? proj.href : "/about";
  const linkLabel = proj ? "Open case study" : "Read about me";

  return (
    <div
      className={`w-[252px] rounded-[12px] border bg-[var(--paper)] p-4 text-[var(--ink)] transition-[border-color,box-shadow] duration-200 ${BASE_NODE_SHADOW} ${
        selectedId === "output" ? "border-[var(--ink)]/30" : "border-[var(--accent)]/60"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-[1.5px] !border-[var(--accent)] !bg-[var(--paper)]"
      />

      <div className="flex items-center justify-between font-mono text-[10px] text-[var(--steel)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          output
        </span>
        <span>{badge}</span>
      </div>

      <div className="mt-2.5 font-display text-[19px] font-semibold leading-tight tracking-tight text-[var(--ink)]">
        {heading}
      </div>

      <p className="mt-2 font-sans text-[12px] leading-relaxed text-[var(--ink-2)]">{summary}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-[5px] border border-[var(--line)] bg-[var(--paper-2)]/75 px-2 py-0.5 font-mono text-[9.5px] text-[var(--ink)]"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-3.5 border-t border-[var(--line)] pt-3">
        <div className="font-display text-lg font-semibold leading-none text-[var(--ink)] tabular-nums">
          {metric}
        </div>
        <div className="mt-1 font-mono text-[9.5px] text-[var(--steel)]">{metricLabel}</div>
      </div>

      <div className="nodrag nopan mt-3.5 flex items-center justify-between">
        <Link
          href={linkHref}
          className="font-display text-xs font-semibold text-[var(--ink)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
        >
          {linkLabel} ↗
        </Link>
        {selectedId !== "output" && (
          <button
            type="button"
            onClick={() => data.onSelect("output")}
            className="pressable font-mono text-[10px] text-[var(--steel)] hover:text-[var(--ink)]"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

function TraceEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<Edge<TraceEdgeData>>) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const lit = data?.lit ?? false;
  const animatePacket = data?.animatePacket ?? false;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: lit ? "var(--accent)" : "var(--ink)",
          strokeOpacity: lit ? 0.92 : 0.22,
          strokeWidth: lit ? 1.8 : 1.15,
        }}
      />
      {lit && animatePacket && (
        <circle r="2.8" fill="var(--accent)">
          <animateMotion dur="1.5s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
}

const nodeTypes = {
  capabilityNode: CapabilityNode,
  projectNode: ProjectNode,
  outputNode: OutputTraceNode,
};

const edgeTypes = {
  traceEdge: TraceEdge,
};

const INITIAL_POSITIONS: Record<SelectableId, { x: number; y: number }> = {
  "cap-interactive": { x: 10, y: 42 },
  "cap-ai": { x: 10, y: 140 },
  "cap-fullstack": { x: 10, y: 238 },
  "cap-platform": { x: 10, y: 336 },
  "proj-app-builder": { x: 244, y: 12 },
  "proj-genfill": { x: 244, y: 98 },
  "proj-cocoding": { x: 244, y: 184 },
  "proj-hashmato": { x: 244, y: 270 },
  "proj-igot": { x: 244, y: 356 },
  output: { x: 486, y: 74 },
};

const FIT_VIEW_OPTIONS = { padding: 0.08, maxZoom: 1.04 };

function buildInitialNodes(): Node<TraceNodeData>[] {
  const noop = () => {};
  return [
    ...CAP_IDS.map((id) => ({
      id,
      type: "capabilityNode",
      position: INITIAL_POSITIONS[id],
      data: { id, selectedId: "output" as SelectableId, lit: true, onSelect: noop },
    })),
    ...PROJ_IDS.map((id) => ({
      id,
      type: "projectNode",
      position: INITIAL_POSITIONS[id],
      data: { id, selectedId: "output" as SelectableId, lit: true, onSelect: noop },
    })),
    {
      id: "output",
      type: "outputNode",
      position: INITIAL_POSITIONS.output,
      data: {
        id: "output" as SelectableId,
        selectedId: "output" as SelectableId,
        lit: true,
        onSelect: noop,
      },
    },
  ];
}

function buildInitialEdges(): Edge<TraceEdgeData>[] {
  const list: Edge<TraceEdgeData>[] = [];
  for (const capId of CAP_IDS) {
    for (const projId of CAPABILITIES[capId].projects) {
      list.push({
        id: `e-${capId}-${projId}`,
        source: capId,
        target: projId,
        type: "traceEdge",
        data: { lit: false, animatePacket: false },
      });
    }
  }
  for (const projId of PROJ_IDS) {
    list.push({
      id: `e-${projId}-output`,
      source: projId,
      target: "output",
      type: "traceEdge",
      data: { lit: false, animatePacket: false },
    });
  }
  return list;
}

function HeroFlowInner() {
  const { fitView } = useReactFlow();
  const canvasWrapRef = React.useRef<HTMLDivElement | null>(null);
  useModifierWheelZoom({ containerRef: canvasWrapRef, minZoom: 0.28, maxZoom: 1.15 });
  const { unlockDiscovery, prefersReducedMotion } = usePortfolio();

  const [selectedId, setSelectedId] = useState<SelectableId>("output");
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<TraceNodeData>>(buildInitialNodes());
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge<TraceEdgeData>>(buildInitialEdges());

  const handleSelect = useCallback((next: SelectableId) => {
    setSelectedId((prev) => (prev === next ? "output" : next));
    playSound("tick");
  }, []);

  // Compute highlighted node & edge sets for the current trace selection
  const trace = useMemo(() => {
    const litNodes = new Set<string>(["output"]);
    const litEdges = new Set<string>();

    if (selectedId === "output") {
      // Idle state: keep all nodes legible, gently pulse App Builder path
      CAP_IDS.forEach((c) => litNodes.add(c));
      PROJ_IDS.forEach((p) => litNodes.add(p));
      litEdges.add("e-cap-interactive-proj-app-builder");
      litEdges.add("e-proj-app-builder-output");
    } else if (selectedId.startsWith("cap-")) {
      const cap = CAPABILITIES[selectedId as CapId];
      litNodes.add(cap.id);
      for (const projId of cap.projects) {
        litNodes.add(projId);
        litEdges.add(`e-${cap.id}-${projId}`);
        litEdges.add(`e-${projId}-output`);
      }
    } else if (selectedId.startsWith("proj-")) {
      const projId = selectedId as ProjId;
      litNodes.add(projId);
      litEdges.add(`e-${projId}-output`);
      for (const capId of CAP_IDS) {
        if (CAPABILITIES[capId].projects.includes(projId)) {
          litNodes.add(capId);
          litEdges.add(`e-${capId}-${projId}`);
        }
      }
    }

    return { litNodes, litEdges };
  }, [selectedId]);

  useEffect(() => {
    const mq = window.matchMedia?.("(pointer: coarse)");
    if (!mq) return;
    const sync = () => setIsCoarsePointer(mq.matches);
    const raf = requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", sync);
    };
  }, []);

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

  useEffect(() => {
    setNodes((prev) =>
      prev.map((n) => ({
        ...n,
        data: {
          ...n.data,
          selectedId,
          lit: trace.litNodes.has(n.id),
          onSelect: handleSelect,
        },
      }))
    );
    setEdges((prev) =>
      prev.map((e) => ({
        ...e,
        data: {
          ...e.data,
          lit: trace.litEdges.has(e.id) || e.id.startsWith("custom-"),
          animatePacket: !prefersReducedMotion,
        },
      }))
    );
  }, [handleSelect, prefersReducedMotion, selectedId, setEdges, setNodes, trace]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            id: `custom-${connection.source}-${connection.target}-${Date.now()}`,
            type: "traceEdge",
            data: { lit: true, animatePacket: !prefersReducedMotion },
          },
          eds
        )
      );
      playSound("burst");
      unlockDiscovery("loupe");
    },
    [prefersReducedMotion, setEdges, unlockDiscovery]
  );

  const resetGraph = () => {
    setSelectedId("output");
    setNodes((prev) =>
      prev.map((n) => ({
        ...n,
        position: INITIAL_POSITIONS[n.id as SelectableId] ?? n.position,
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
      data-note="Unboxed @xyflow/react v13 capability-to-project trace graph floating directly on --paper."
      className="hero-flow-surface relative h-[360px] w-full bg-transparent sm:h-[440px] lg:h-[530px]"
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
        minZoom={0.28}
        maxZoom={1.15}
        zoomOnScroll={false}
        panOnScroll={false}
        zoomOnPinch
        zoomOnDoubleClick={false}
        panOnDrag={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        <Panel position="top-right" className="!m-0 flex items-center gap-2">
          <span className="pointer-events-none hidden font-hand text-base font-semibold text-[var(--accent)] sm:inline">
            Click a node to trace. Drag to rearrange.
          </span>
          <button
            type="button"
            onClick={resetGraph}
            className="pressable rounded-full border border-[var(--line)] bg-[var(--paper)]/90 px-2.5 py-1 font-mono text-[10px] text-[var(--steel)] backdrop-blur-sm hover:border-[var(--ink)]/40 hover:text-[var(--ink)]"
          >
            Reset
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}

export function HeroFlowCanvas() {
  return (
    <ReactFlowProvider>
      <HeroFlowInner />
    </ReactFlowProvider>
  );
}
