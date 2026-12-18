"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  Handle,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { playSound } from "@/lib/sound";
import { HandNudge } from "@/components/ui/HandNudge";
import { useModifierWheelZoom } from "@/hooks/useModifierWheelZoom";
import { useCoarsePointer } from "@/hooks/useCoarsePointer";

const TaskKind = {
  TOOL: "tool",
  AGENT: "agent",
} as const;
type TaskKind = (typeof TaskKind)[keyof typeof TaskKind];

const TaskIconKind = {
  CHAT: "chat",
  UPLOAD: "upload",
  BOT: "bot",
  MAIL: "mail",
  CALENDAR: "calendar",
  SEND: "send",
} as const;
type TaskIconKind = (typeof TaskIconKind)[keyof typeof TaskIconKind];

interface TaskNodeData extends Record<string, unknown> {
  num: number;
  title: string;
  kind: TaskKind;
  icon: TaskIconKind;
  subtitle: string;
  portColor: string;
  canAdd?: boolean;
  onAddChild?: (parentId: string) => void;
  saving?: boolean;
  highlighted?: boolean;
}

type AgentNode = Node<TaskNodeData, "agentTask">;

interface TaskTemplate {
  id: string;
  num: number;
  title: string;
  kind: TaskKind;
  icon: TaskIconKind;
  subtitle: string;
  portColor: string;
}

const INITIAL_TASKS: TaskTemplate[] = [
  {
    id: "1",
    num: 1,
    title: "Follow-up",
    kind: TaskKind.TOOL,
    icon: TaskIconKind.CHAT,
    subtitle: "Ask the recruiter for the details",
    portColor: "#8ab4ff",
  },
  {
    id: "2",
    num: 2,
    title: "File upload (OCR)",
    kind: TaskKind.TOOL,
    icon: TaskIconKind.UPLOAD,
    subtitle: "Read the job description PDF",
    portColor: "#e6a03a",
  },
  {
    id: "3",
    num: 3,
    title: "Search online",
    kind: TaskKind.AGENT,
    icon: TaskIconKind.BOT,
    subtitle: "Find the letter template and tone",
    portColor: "#b4a2ff",
  },
  {
    id: "4",
    num: 4,
    title: "Start Writing",
    kind: TaskKind.AGENT,
    icon: TaskIconKind.BOT,
    subtitle: "Draft the letter from tasks 1 to 3",
    portColor: "#9ae06c",
  },
  {
    id: "5",
    num: 5,
    title: "Send Mail",
    kind: TaskKind.TOOL,
    icon: TaskIconKind.MAIL,
    subtitle: "Email the letter as a PDF",
    portColor: "#8ab4ff",
  },
  {
    id: "6",
    num: 6,
    title: "Meeting",
    kind: TaskKind.TOOL,
    icon: TaskIconKind.CALENDAR,
    subtitle: "Book a welcome call for day one",
    portColor: "#ef5b8c",
  },
];

const EXTRA_TASKS: Omit<TaskTemplate, "id" | "num">[] = [
  {
    title: "Review",
    kind: TaskKind.TOOL,
    icon: TaskIconKind.CHAT,
    subtitle: "Ask the recruiter to approve it",
    portColor: "#8ab4ff",
  },
  {
    title: "Telegram",
    kind: TaskKind.TOOL,
    icon: TaskIconKind.SEND,
    subtitle: "Tell the recruiter it has gone out",
    portColor: "#8ab4ff",
  },
  {
    title: "Summarize",
    kind: TaskKind.AGENT,
    icon: TaskIconKind.BOT,
    subtitle: "Brief the hiring manager in a line",
    portColor: "#c7f36b",
  },
];

function makeEdge(source: string, target: string, color: string): Edge {
  return {
    id: `e${source}-${target}`,
    source,
    target,
    type: "default",
    data: { color },
    style: { stroke: color, strokeWidth: 1.75, cursor: "pointer" },
  };
}

const INITIAL_EDGES: Edge[] = [
  makeEdge("1", "2", "#8ab4ff"),
  makeEdge("1", "3", "#8ab4ff"),
  makeEdge("2", "4", "#e6a03a"),
  makeEdge("3", "4", "#b4a2ff"),
  makeEdge("4", "5", "#9ae06c"),
  makeEdge("4", "6", "#9ae06c"),
];

const NODE_W = 196;
const NODE_H = 124;
const PAD_X = 40;
const PAD_TOP = 68;
const PAD_BOTTOM = 28;

function computeLayers(nodes: AgentNode[], edges: Edge[]): AgentNode[][] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const n of nodes) {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  }
  for (const e of edges) {
    if (!byId.has(e.source) || !byId.has(e.target)) continue;
    adj.get(e.source)!.push(e.target);
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
  }

  const layers: AgentNode[][] = [];
  const placed = new Set<string>();
  let frontier = nodes
    .filter((n) => (inDegree.get(n.id) ?? 0) === 0)
    .sort((a, b) => a.data.num - b.data.num);

  while (frontier.length > 0) {
    layers.push(frontier);
    const next: AgentNode[] = [];
    for (const node of frontier) {
      placed.add(node.id);
      for (const targetId of adj.get(node.id) ?? []) {
        const deg = (inDegree.get(targetId) ?? 1) - 1;
        inDegree.set(targetId, deg);
        if (deg === 0) {
          const targetNode = byId.get(targetId);
          if (targetNode) next.push(targetNode);
        }
      }
    }
    frontier = next.sort((a, b) => a.data.num - b.data.num);
  }

  const remaining = nodes.filter((n) => !placed.has(n.id));
  if (remaining.length > 0) layers.push(remaining);

  return layers;
}

function layoutAndNumberNodes(nodes: AgentNode[], edges: Edge[]): AgentNode[] {
  const layers = computeLayers(nodes, edges);
  const pos = new Map<string, { x: number; y: number }>();
  const numMap = new Map<string, number>();
  const colGap = 264;
  const rowGap = 158;
  const maxRows = Math.max(1, ...layers.map((l) => l.length));
  const totalCanvasH = (maxRows - 1) * rowGap + NODE_H;
  let seq = 1;

  layers.forEach((layer, colIdx) => {
    const layerH = (layer.length - 1) * rowGap + NODE_H;
    const startY = (totalCanvasH - layerH) / 2;
    layer.forEach((node, rowIdx) => {
      numMap.set(node.id, seq++);
      pos.set(node.id, {
        x: colIdx * colGap,
        y: startY + rowIdx * rowGap,
      });
    });
  });

  return nodes.map((n) => ({
    ...n,
    position: pos.get(n.id) ?? n.position,
    data: {
      ...n.data,
      num: numMap.get(n.id) ?? n.data.num,
    },
  }));
}

interface CycleCheckInput {
  edges: Edge[];
  source: string;
  target: string;
}

function wouldCreateCycle({ edges, source, target }: CycleCheckInput): boolean {
  if (source === target) return true;
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    const list = adj.get(e.source) ?? [];
    list.push(e.target);
    adj.set(e.source, list);
  }
  const stack = [target];
  const visited = new Set<string>();
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (cur === source) return true;
    if (visited.has(cur)) continue;
    visited.add(cur);
    for (const next of adj.get(cur) ?? []) {
      stack.push(next);
    }
  }
  return false;
}

function buildInitialNodes(): AgentNode[] {
  const raw: AgentNode[] = INITIAL_TASKS.map((t) => ({
    id: t.id,
    type: "agentTask",
    position: { x: 0, y: 0 },
    width: 196,
    height: 124,
    data: {
      num: t.num,
      title: t.title,
      kind: t.kind,
      icon: t.icon,
      subtitle: t.subtitle,
      portColor: t.portColor,
    },
  }));
  return layoutAndNumberNodes(raw, INITIAL_EDGES);
}

const INITIAL_NODES = buildInitialNodes();

function TaskGlyph({ kind }: { kind: TaskIconKind }) {
  switch (kind) {
    case TaskIconKind.CHAT:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 3.5h11v8h-6l-3 2v-2h-2z" />
        </svg>
      );
    case TaskIconKind.UPLOAD:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 10.5V3M5 6l3-3 3 3M3 12.5h10" />
        </svg>
      );
    case TaskIconKind.BOT:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="10" height="8" rx="2" />
          <path d="M8 2.5V5M6 9h.01M10 9h.01" />
        </svg>
      );
    case TaskIconKind.MAIL:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
          <path d="M2.5 4.5 8 8.5l5.5-4" />
        </svg>
      );
    case TaskIconKind.CALENDAR:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
          <path d="M5.5 2v2.5M10.5 2v2.5M2.5 7h11" />
        </svg>
      );
    case TaskIconKind.SEND:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13.5 2.5 7 9M13.5 2.5 9.5 13.5 7 9 2.5 6.5z" />
        </svg>
      );
  }
}

function AgentTaskNode({ id, data, selected }: NodeProps<AgentNode>) {
  const isAgent = data.kind === TaskKind.AGENT;
  const kindColor = isAgent ? "#3fbf7f" : "#8ab4ff";
  const kindFill = isAgent ? "#13231a" : "#141b29";
  const isLit = selected || data.highlighted;

  return (
    <div
      style={{
        borderColor: data.saving ? "rgba(244, 241, 232, 0.7)" : kindColor,
        backgroundColor: data.saving ? "#1b1b1a" : kindFill,
      }}
      className={`group relative grid h-[124px] w-[196px] content-start gap-[0.55rem] rounded-[12px] border-[1.5px] px-[0.85rem] py-[0.7rem] text-[#f4f1e8] transition-[opacity,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        data.saving ? "border-dashed opacity-78" : ""
      } ${isLit ? "shadow-[0_0_0_2px_rgba(244,241,232,0.55)]" : ""}`}
    >
      {/* Left target handle: hollow dark center with kind-colored ring */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ borderColor: kindColor, backgroundColor: "#0f0f0f" }}
        className="!h-[11px] !w-[11px] !min-h-0 !min-w-0 !rounded-full !border-[2px]"
      />

      <div className="flex items-baseline justify-between gap-2 text-[0.875rem] font-semibold">
        <span className="truncate">{data.title}</span>
        <span style={{ color: kindColor }} className="shrink-0 font-mono text-[0.75rem] tabular-nums">
          #{data.num}
        </span>
      </div>

      <div className="flex items-center gap-[0.45rem] font-mono text-[0.75rem] text-[#a9a79c]">
        <span
          style={{
            color: kindColor,
            backgroundColor: `color-mix(in srgb, ${kindColor} 16%, transparent)`,
          }}
          className="grid h-[1.6rem] w-[1.6rem] shrink-0 place-items-center rounded-full"
        >
          <TaskGlyph kind={data.icon} />
        </span>
        <span>{data.saving ? "saving…" : data.kind}</span>
      </div>

      <p className="line-clamp-2 text-[0.8125rem] leading-[1.35] text-[#a9a79c]">{data.subtitle}</p>

      {/* Right source handle: solid task-colored dot */}
      <Handle
        type="source"
        position={Position.Right}
        style={{ backgroundColor: data.portColor, borderColor: "#0f0f0f" }}
        className="!h-[11px] !w-[11px] !min-h-0 !min-w-0 !rounded-full !border-[2px]"
      />

      {/* Bottom-right lime-green + button (--color-signal: #c7f36b) */}
      {data.canAdd && data.onAddChild && (
        <button
          type="button"
          aria-label={`Add task after ${data.title}`}
          onClick={(e) => {
            e.stopPropagation();
            data.onAddChild?.(id);
          }}
          className="nodrag nopan absolute -right-[13px] -bottom-[13px] z-10 grid h-[26px] w-[26px] cursor-pointer place-items-center rounded-full border-2 border-[#0f0f0f] bg-[#c7f36b] text-[#171815] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.12] motion-reduce:hover:scale-100 active:scale-[0.96] motion-reduce:active:scale-100"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 2.5v7M2.5 6h7" />
          </svg>
        </button>
      )}
    </div>
  );
}

const NODE_TYPES = { agentTask: AgentTaskNode };

function RewirerCanvas() {
  const { setViewport } = useReactFlow();
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  useModifierWheelZoom({ containerRef: canvasWrapRef, minZoom: 0.2, maxZoom: 1.5 });
  const isCoarsePointer = useCoarsePointer();
  const [nodes, setNodes, onNodesChange] = useNodesState<AgentNode>(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(INITIAL_EDGES);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [extraIndex, setExtraIndex] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const nodesRef = useRef(nodes);
  const pendingTimersRef = useRef<number[]>([]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    return () => {
      pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
      pendingTimersRef.current = [];
    };
  }, []);

  const layers = useMemo(() => computeLayers(nodes, edges), [nodes, edges]);
  const canAddMore = extraIndex < EXTRA_TASKS.length;

  const fitToNodes = useCallback(
    (targetNodes: AgentNode[], animate = true) => {
      const el = canvasWrapRef.current;
      if (!el || targetNodes.length === 0) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (cw <= 0 || ch <= 0) return;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const n of targetNodes) {
        minX = Math.min(minX, n.position.x - 14);
        maxX = Math.max(maxX, n.position.x + NODE_W + 18);
        minY = Math.min(minY, n.position.y - 14);
        maxY = Math.max(maxY, n.position.y + NODE_H + 18);
      }

      const graphW = Math.max(1, maxX - minX);
      const graphH = Math.max(1, maxY - minY);
      const availW = Math.max(80, cw - PAD_X * 2);
      const availH = Math.max(80, ch - PAD_TOP - PAD_BOTTOM);
      const zoom = Math.max(0.2, Math.min(0.95, availW / graphW, availH / graphH));
      const x = (cw - graphW * zoom) / 2 - minX * zoom;
      const y = PAD_TOP + (availH - graphH * zoom) / 2 - minY * zoom;

      window.requestAnimationFrame(() => {
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        void setViewport({ x, y, zoom }, { duration: animate && !reduced ? 240 : 0 });
      });
    },
    [setViewport]
  );

  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      fitToNodes(nodesRef.current, false);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitToNodes]);

  const handleAddChild = useCallback(
    (parentId: string) => {
      if (extraIndex >= EXTRA_TASKS.length) return;
      const template = EXTRA_TASKS[extraIndex];
      const newId = `extra-${extraIndex + 1}`;
      const parentNode = nodes.find((n) => n.id === parentId);

      const newNode: AgentNode = {
        id: newId,
        type: "agentTask",
        position: { x: 0, y: 0 },
        width: NODE_W,
        height: NODE_H,
        data: {
          num: nodes.length + 1,
          title: template.title,
          kind: template.kind,
          icon: template.icon,
          subtitle: template.subtitle,
          portColor: template.portColor,
          saving: true,
        },
      };

      const edgeColor = parentNode?.data.portColor ?? "#8ab4ff";
      const nextEdges = [...edges, makeEdge(parentId, newId, edgeColor)];
      const nextNodes = layoutAndNumberNodes([...nodes, newNode], nextEdges);
      setNodes(nextNodes);
      setEdges(nextEdges);
      setExtraIndex((i) => i + 1);
      setFeedback(`Added ${template.title} — syncing with run order…`);
      playSound("tick");
      fitToNodes(nextNodes, true);

      const timerId = window.setTimeout(() => {
        pendingTimersRef.current = pendingTimersRef.current.filter((id) => id !== timerId);
        setNodes((curr) =>
          curr.map((n) => (n.id === newId ? { ...n, data: { ...n.data, saving: false } } : n))
        );
        setFeedback(`${template.title} synced.`);
        playSound("found");
      }, 550);
      pendingTimersRef.current.push(timerId);
    },
    [edges, extraIndex, fitToNodes, nodes, setEdges, setNodes]
  );

  const renderedNodes = useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          highlighted: n.id === hoveredId,
          canAdd: canAddMore,
          onAddChild: handleAddChild,
        },
      })),
    [nodes, hoveredId, canAddMore, handleAddChild]
  );

  const renderedEdges = useMemo(
    () =>
      edges.map((e) => {
        const baseColor = typeof e.data?.color === "string" ? e.data.color : "#8ab4ff";
        const isHovered = e.id === hoveredEdgeId;
        const isConnected = hoveredId !== null && (e.source === hoveredId || e.target === hoveredId);
        const dimmed = hoveredId !== null && !isConnected;
        const stroke = isHovered ? "#ef5b8c" : baseColor;
        return {
          ...e,
          type: "default",
          animated: isConnected,
          style: {
            stroke,
            strokeWidth: isHovered || isConnected ? 2.4 : 1.75,
            opacity: dimmed ? 0.25 : 1,
            cursor: "pointer",
          },
        };
      }),
    [edges, hoveredEdgeId, hoveredId]
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      const { source, target } = connection;
      if (!source || !target) return;

      if (edges.some((e) => e.source === source && e.target === target)) {
        setFeedback("That edge already exists.");
        return;
      }

      if (wouldCreateCycle({ edges, source, target })) {
        playSound("tick");
        setFeedback("Loop refused — a connection that would loop back cannot run in order.");
        return;
      }

      const sourceNode = nodes.find((n) => n.id === source);
      const color = sourceNode?.data.portColor ?? "#8ab4ff";
      const nextEdges = [...edges, makeEdge(source, target, color)];
      const nextNodes = layoutAndNumberNodes(nodes, nextEdges);
      setEdges(nextEdges);
      setNodes(nextNodes);
      setFeedback(`Connected ${sourceNode?.data.title ?? source}. Run order updated.`);
      playSound("found");
      fitToNodes(nextNodes, true);
    },
    [edges, fitToNodes, nodes, setEdges, setNodes]
  );

  const handleEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: Edge) => {
      const nextEdges = edges.filter((e) => e.id !== edge.id);
      const nextNodes = layoutAndNumberNodes(nodes, nextEdges);
      setEdges(nextEdges);
      setNodes(nextNodes);
      setHoveredEdgeId(null);
      setFeedback("Removed connection. Run order updated.");
      playSound("tick");
      fitToNodes(nextNodes, true);
    },
    [edges, fitToNodes, nodes, setEdges, setNodes]
  );

  const handleEdgesDelete = useCallback(
    (deleted: Edge[]) => {
      if (deleted.length === 0) return;
      const deletedIds = new Set(deleted.map((e) => e.id));
      const nextEdges = edges.filter((e) => !deletedIds.has(e.id));
      const nextNodes = layoutAndNumberNodes(nodes, nextEdges);
      setEdges(nextEdges);
      setNodes(nextNodes);
      setHoveredEdgeId(null);
      setFeedback("Removed connection. Run order updated.");
      playSound("tick");
      fitToNodes(nextNodes, true);
    },
    [edges, fitToNodes, nodes, setEdges, setNodes]
  );

  const handleAutoLayout = useCallback(() => {
    const nextNodes = layoutAndNumberNodes(nodes, edges);
    setNodes(nextNodes);
    setFeedback("Auto-laid out by topological layer.");
    playSound("tick");
    fitToNodes(nextNodes, true);
  }, [edges, fitToNodes, nodes, setNodes]);

  const handleReset = useCallback(() => {
    pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
    pendingTimersRef.current = [];
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setExtraIndex(0);
    setHoveredId(null);
    setHoveredEdgeId(null);
    setFeedback(null);
    playSound("tick");
    fitToNodes(INITIAL_NODES, true);
  }, [fitToNodes, setEdges, setNodes]);

  return (
    <figure className="space-y-3" data-no-lens="true">
      {/* Outer card matching old portfolio .ag-layout */}
      <div className="grid gap-5 rounded-[14px] border border-[var(--line)] bg-[var(--paper)] p-4 md:p-5">
        <div className="space-y-1">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--ink)]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            <span>Rewire the agent</span>
          </p>
          <p className="max-w-[66ch] text-[13px] leading-relaxed text-[var(--ink-2)]">
            Drag from a task&apos;s right-hand port to another task to connect them, click a
            connection to remove it, or press + to add a task. The run order and the layout follow
            the edges on every change, and a connection that would loop back is refused.
          </p>
        </div>

        {/* .ag-canvas: full ReactFlow viewport with <Panel position="top-left"> */}
        <div
          ref={canvasWrapRef}
          className="relative h-[clamp(22rem,34vw,27rem)] w-full overflow-hidden rounded-[10px] bg-[#0f0f0f] text-[#f4f1e8]"
        >
          <HandNudge
            label="Drag ports or click +"
            arrow="down-right"
            className="top-4 right-6 !hidden lg:!flex"
          />
          <ReactFlow
            nodes={renderedNodes}
            edges={renderedEdges}
            nodeTypes={NODE_TYPES}
            connectionLineType={ConnectionLineType.Bezier}
            connectionLineStyle={{ stroke: "#8ab4ff", strokeWidth: 2 }}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={handleConnect}
            onEdgeClick={handleEdgeClick}
            onEdgesDelete={handleEdgesDelete}
            deleteKeyCode={["Backspace", "Delete"]}
            onEdgeMouseEnter={(_e, edge) => setHoveredEdgeId(edge.id)}
            onEdgeMouseLeave={() => setHoveredEdgeId(null)}
            onNodeMouseEnter={(_e, node) => setHoveredId(node.id)}
            onNodeMouseLeave={() => setHoveredId(null)}
            onInit={() => fitToNodes(nodesRef.current, false)}
            minZoom={0.2}
            maxZoom={1.5}
            zoomOnScroll={false}
            panOnScroll={false}
            zoomOnPinch={!isCoarsePointer}
            zoomOnDoubleClick={false}
            panOnDrag={false}
            nodesDraggable={!isCoarsePointer}
            nodesConnectable={!isCoarsePointer}
            preventScrolling={false}
            proOptions={{ hideAttribution: true }}
          >
            <Panel position="top-left" className="!m-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleAutoLayout}
                className="inline-flex min-h-[2.5rem] cursor-pointer items-center gap-[0.45rem] rounded-full border border-[#30302c] bg-[#1b1b1a]/95 px-4 text-[0.9375rem] font-medium text-[#f4f1e8] backdrop-blur-md transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#262624] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_0_0_1.5px_#c7f36b] active:scale-[0.96] motion-reduce:active:scale-100"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <rect x="2" y="2" width="5" height="5" rx="1" />
                  <rect x="9" y="2" width="5" height="5" rx="1" />
                  <rect x="2" y="9" width="5" height="5" rx="1" />
                  <rect x="9" y="9" width="5" height="5" rx="1" />
                </svg>
                <span>Auto Layout</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[2.5rem] cursor-pointer items-center rounded-full border border-[#30302c] bg-[#1b1b1a]/95 px-4 text-[0.9375rem] font-medium text-[#f4f1e8] backdrop-blur-md transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#262624] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_0_0_1.5px_#c7f36b] active:scale-[0.96] motion-reduce:active:scale-100"
              >
                Reset
              </button>
            </Panel>

            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color="rgba(255, 255, 255, 0.1)"
            />
          </ReactFlow>
        </div>

        {/* .ag-panel: editorial Run Order columns with hairline vertical dividers */}
        <div className="grid gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em] text-[var(--ink)]">
              Run order
            </h3>
            <span aria-live="polite" className="truncate font-mono text-[11px] text-[var(--steel)]">
              {hoveredEdgeId
                ? "Click edge to remove"
                : (feedback ??
                    `${layers.length} ${layers.length === 1 ? "layer" : "layers"} · ${nodes.length} ${nodes.length === 1 ? "task" : "tasks"}`)}
            </span>
          </div>

          <div
            className={`grid grid-cols-1 gap-y-2 sm:grid-cols-2 ${
              layers.length > 4 ? "lg:grid-cols-3" : "lg:grid-cols-4"
            }`}
          >
            {layers.map((layer, idx) => (
              <div
                key={`layer-${idx + 1}`}
                className={`grid min-w-0 content-start gap-[0.45rem] overflow-hidden border-t border-[var(--line)] py-3 sm:px-3 ${
                  layers.length > 4
                    ? "lg:border-t lg:[&:nth-child(-n+3)]:border-t-0 lg:[&:not(:nth-child(3n+1))]:border-l"
                    : "lg:border-t-0 lg:[&:not(:first-child)]:border-l"
                }`}
              >
                <div className="font-mono text-[0.75rem] text-[var(--steel)]">Layer {idx + 1}</div>
                <ul className="grid min-w-0 gap-[0.4rem]">
                  {layer.map((node) => {
                    const isAgent = node.data.kind === TaskKind.AGENT;
                    const active = hoveredId === node.id;
                    return (
                      <li key={node.id} className="min-w-0">
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => setHoveredId((prev) => (prev === node.id ? null : node.id))}
                          onPointerEnter={(e) => {
                            if (e.pointerType === "mouse") setHoveredId(node.id);
                          }}
                          onPointerLeave={(e) => {
                            if (e.pointerType === "mouse") setHoveredId(null);
                          }}
                          onFocus={() => setHoveredId(node.id)}
                          onBlur={() => setHoveredId(null)}
                          className={`pressable flex min-h-[1.75rem] w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-[6px] px-1 text-left text-[0.875rem] leading-[1.2] ${
                            node.data.saving
                              ? "text-[var(--steel)]"
                              : active
                                ? "bg-[var(--paper-2)] text-[var(--ink)]"
                                : "text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]/70"
                          }`}
                        >
                          <span
                            className={`inline-grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[var(--ink)] text-[0.75rem] font-bold text-[#171815] tabular-nums ${
                              node.data.saving ? "border-dashed bg-transparent text-[var(--steel)]" : "bg-[#b4a2ff]"
                            }`}
                          >
                            {node.data.num}
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: isAgent ? "#2f9e63" : "#3f6fd1" }}
                          />
                          <span className="min-w-0 flex-1 truncate">{node.data.title}</span>
                          {node.data.saving && (
                            <span className="shrink-0 font-mono text-[0.7rem] text-[var(--steel)]">
                              saving…
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-[0.8125rem] leading-relaxed text-[var(--steel)]">
            The run order is worked out from the edges: a task runs once everything feeding it has.
          </p>
        </div>
      </div>

      <figcaption className="font-mono text-[11px] text-[var(--steel)]">
        A simplified reconstruction for this portfolio. iGOT.ai Studio&apos;s engine syncs these
        edges with the backend; here the order is computed in the browser.
      </figcaption>
    </figure>
  );
}

export function IgotAgentRewirer() {
  return (
    <ReactFlowProvider>
      <RewirerCanvas />
    </ReactFlowProvider>
  );
}
