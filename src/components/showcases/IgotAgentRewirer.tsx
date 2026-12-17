"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Handle,
  MarkerType,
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

const TaskKind = {
  TOOL: "tool",
  AGENT: "agent",
} as const;
type TaskKind = (typeof TaskKind)[keyof typeof TaskKind];

interface TaskNodeData extends Record<string, unknown> {
  num: number;
  title: string;
  kind: TaskKind;
  subtitle: string;
  saving?: boolean;
}

type AgentNode = Node<TaskNodeData, "agentTask">;

const INITIAL_TASKS: {
  id: string;
  num: number;
  title: string;
  kind: TaskKind;
  subtitle: string;
}[] = [
  {
    id: "1",
    num: 1,
    title: "Follow-up",
    kind: TaskKind.TOOL,
    subtitle: "Ask the recruiter for the details",
  },
  {
    id: "2",
    num: 2,
    title: "File upload (OCR)",
    kind: TaskKind.TOOL,
    subtitle: "Read the job description PDF",
  },
  {
    id: "3",
    num: 3,
    title: "Search online",
    kind: TaskKind.AGENT,
    subtitle: "Find the letter template and tone",
  },
  {
    id: "4",
    num: 4,
    title: "Start Writing",
    kind: TaskKind.AGENT,
    subtitle: "Draft the letter from tasks 1 to 3",
  },
  {
    id: "5",
    num: 5,
    title: "Send Mail",
    kind: TaskKind.TOOL,
    subtitle: "Email the letter as a PDF",
  },
  {
    id: "6",
    num: 6,
    title: "Meeting",
    kind: TaskKind.TOOL,
    subtitle: "Book a welcome call for day one",
  },
];

const EXTRA_TASKS: { title: string; kind: TaskKind; subtitle: string }[] = [
  { title: "Telegram alert", kind: TaskKind.TOOL, subtitle: "Notify hiring manager on send" },
  { title: "Archive PDF", kind: TaskKind.TOOL, subtitle: "Save signed copy to Drive" },
  { title: "Update CRM", kind: TaskKind.TOOL, subtitle: "Move candidate to Offer Sent" },
  { title: "Audit log", kind: TaskKind.AGENT, subtitle: "Record versioned prompt trace" },
];

const INITIAL_EDGES: Edge[] = [
  { id: "e1-2", source: "1", target: "2" },
  { id: "e1-3", source: "1", target: "3" },
  { id: "e2-4", source: "2", target: "4" },
  { id: "e3-4", source: "3", target: "4" },
  { id: "e4-5", source: "4", target: "5" },
  { id: "e4-6", source: "4", target: "6" },
].map((e) => ({
  ...e,
  type: "smoothstep",
  markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: "#71717a" },
  style: { stroke: "#71717a", strokeWidth: 1.6 },
}));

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

function layoutNodes(nodes: AgentNode[], edges: Edge[]): AgentNode[] {
  const layers = computeLayers(nodes, edges);
  const pos = new Map<string, { x: number; y: number }>();
  const colGap = 228;
  const rowGap = 114;

  layers.forEach((layer, colIdx) => {
    const totalHeight = (layer.length - 1) * rowGap;
    const startY = Math.max(24, 150 - totalHeight / 2);
    layer.forEach((node, rowIdx) => {
      pos.set(node.id, {
        x: 24 + colIdx * colGap,
        y: startY + rowIdx * rowGap,
      });
    });
  });

  return nodes.map((n) => ({
    ...n,
    position: pos.get(n.id) ?? n.position,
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
    data: {
      num: t.num,
      title: t.title,
      kind: t.kind,
      subtitle: t.subtitle,
    },
  }));
  return layoutNodes(raw, INITIAL_EDGES);
}

const INITIAL_NODES = buildInitialNodes();

function AgentTaskNode({ data, selected }: NodeProps<AgentNode>) {
  const isAgent = data.kind === TaskKind.AGENT;
  return (
    <div
      className={`w-[186px] rounded-[9px] border bg-[#19191d] px-3 py-2.5 text-[#f4f1e8] shadow-sm transition-[border-color,box-shadow] duration-150 ${
        selected
          ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25"
          : "border-white/12 hover:border-white/25"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-[1.5px] !border-[#19191d] !bg-[#a1a1aa]"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] tabular-nums text-[#a1a1aa]">#{data.num}</span>
        <span
          className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider ${
            data.saving
              ? "bg-[var(--accent)]/20 text-[var(--accent)]"
              : isAgent
                ? "bg-violet-500/20 text-violet-300"
                : "bg-white/10 text-[#d4d4d8]"
          }`}
        >
          {data.saving ? "saving…" : data.kind}
        </span>
      </div>
      <div className="mt-1 truncate text-[12.5px] font-semibold tracking-[-0.01em] text-[#f4f1e8]">
        {data.title}
      </div>
      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#a1a1aa]">
        {data.subtitle}
      </p>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-[1.5px] !border-[#19191d] !bg-[var(--accent)]"
      />
    </div>
  );
}

const NODE_TYPES = { agentTask: AgentTaskNode };

function RewirerCanvas() {
  const { fitView } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<AgentNode>(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(INITIAL_EDGES);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [extraIndex, setExtraIndex] = useState(0);

  const layers = useMemo(() => computeLayers(nodes, edges), [nodes, edges]);

  const scheduleFit = useCallback(() => {
    window.requestAnimationFrame(() => {
      void fitView({ padding: 0.18, duration: 240 });
    });
  }, [fitView]);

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
        setFeedback("Loop refused — edges must stay acyclic so execution order is deterministic.");
        return;
      }

      const nextEdge: Edge = {
        id: `e${source}-${target}`,
        source,
        target,
        type: "smoothstep",
        markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: "#71717a" },
        style: { stroke: "#71717a", strokeWidth: 1.6 },
      };

      const nextEdges = [...edges, nextEdge];
      setEdges(nextEdges);
      setNodes((curr) => layoutNodes(curr, nextEdges));
      setFeedback(`Connected #${source} → #${target}. Run order updated.`);
      playSound("found");
      scheduleFit();
    },
    [edges, scheduleFit, setEdges, setNodes]
  );

  const handleEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: Edge) => {
      const nextEdges = edges.filter((e) => e.id !== edge.id);
      setEdges(nextEdges);
      setNodes((curr) => layoutNodes(curr, nextEdges));
      setFeedback(`Removed edge #${edge.source} → #${edge.target}.`);
      playSound("tick");
    },
    [edges, setEdges, setNodes]
  );

  const handleAddTask = useCallback(() => {
    const template = EXTRA_TASKS[extraIndex % EXTRA_TASKS.length];
    const nextNum = nodes.reduce((max, n) => Math.max(max, n.data.num), 0) + 1;
    const id = String(nextNum);
    const lastLayer = layers[layers.length - 1];
    const parentId = lastLayer?.[0]?.id;

    const newNode: AgentNode = {
      id,
      type: "agentTask",
      position: { x: 0, y: 0 },
      data: {
        num: nextNum,
        title: template.title,
        kind: template.kind,
        subtitle: template.subtitle,
        saving: true,
      },
    };

    const nextEdges = parentId
      ? [
          ...edges,
          {
            id: `e${parentId}-${id}`,
            source: parentId,
            target: id,
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: "#71717a" },
            style: { stroke: "#71717a", strokeWidth: 1.6 },
          },
        ]
      : edges;

    const nextNodes = layoutNodes([...nodes, newNode], nextEdges);
    setNodes(nextNodes);
    setEdges(nextEdges);
    setExtraIndex((i) => i + 1);
    setFeedback(`Added #${nextNum} ${template.title} optimistically — reconciling…`);
    playSound("tick");
    scheduleFit();

    window.setTimeout(() => {
      setNodes((curr) =>
        curr.map((n) => (n.id === id ? { ...n, data: { ...n.data, saving: false } } : n))
      );
      setFeedback(`#${nextNum} ${template.title} synced with execution order.`);
      playSound("found");
    }, 550);
  }, [edges, extraIndex, layers, nodes, scheduleFit, setEdges, setNodes]);

  const handleAutoLayout = useCallback(() => {
    setNodes((curr) => layoutNodes(curr, edges));
    setFeedback("Auto-laid out by topological layer.");
    playSound("tick");
    scheduleFit();
  }, [edges, scheduleFit, setNodes]);

  const handleReset = useCallback(() => {
    setNodes(buildInitialNodes());
    setEdges(INITIAL_EDGES);
    setExtraIndex(0);
    setFeedback(null);
    playSound("tick");
    scheduleFit();
  }, [scheduleFit, setEdges, setNodes]);

  return (
    <figure className="space-y-3" data-no-lens="true">
      <div className="overflow-hidden rounded-[12px] border border-[var(--line)] bg-[#141416] text-[#f4f1e8]">
        {/* Header + Controls */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 bg-[#18181b] p-4 md:p-5">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#f4f1e8]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              <span>Rewire the agent</span>
            </p>
            <p className="max-w-[58ch] text-[13px] leading-relaxed text-[#a1a1aa]">
              Drag from a task&apos;s right-hand port to another task to connect them, click a
              connection to remove it, or press + to add a task. A connection that would loop back
              is refused.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleAddTask}
              className="cursor-pointer rounded-full border border-[var(--accent)] bg-[var(--accent)] px-3 py-1 font-mono text-[11px] font-medium text-white transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90 active:scale-[0.97] motion-reduce:active:scale-100"
            >
              + Add task
            </button>
            <button
              type="button"
              onClick={handleAutoLayout}
              className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e4e4e7] transition-[border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/35 [@media(hover:hover)_and_(pointer:fine)]:hover:text-white active:scale-[0.97] motion-reduce:active:scale-100"
            >
              Auto Layout
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer rounded-full border border-white/12 bg-transparent px-3 py-1 font-mono text-[11px] text-[#a1a1aa] transition-[border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/30 [@media(hover:hover)_and_(pointer:fine)]:hover:text-white active:scale-[0.97] motion-reduce:active:scale-100"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Canvas + Live Run Order Sidebar */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="h-[380px] w-full border-b border-white/10 lg:h-[420px] lg:border-r lg:border-b-0">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={NODE_TYPES}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={handleConnect}
              onEdgeClick={handleEdgeClick}
              fitView
              fitViewOptions={{ padding: 0.18 }}
              minZoom={0.45}
              maxZoom={1.5}
              proOptions={{ hideAttribution: true }}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={18}
                size={1}
                color="rgba(244, 241, 232, 0.14)"
              />
            </ReactFlow>
          </div>

          <aside className="flex flex-col justify-between bg-[#18181b]/90 p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#f4f1e8]">
                  Run order
                </h3>
                <span className="font-mono text-[10px] tabular-nums text-[#a1a1aa]">
                  {layers.length} layers
                </span>
              </div>

              <ol aria-live="polite" className="space-y-2.5">
                {layers.map((layer, idx) => (
                  <li key={`layer-${idx + 1}`} className="space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                      Layer {idx + 1}
                    </div>
                    <ul className="space-y-1">
                      {layer.map((node) => (
                        <li
                          key={node.id}
                          className="flex items-center gap-2 rounded-[6px] border border-white/8 bg-[#141416] px-2 py-1 text-[11.5px] text-[#e4e4e7]"
                        >
                          <span className="font-mono text-[10px] tabular-nums text-[#71717a]">
                            {node.data.num}
                          </span>
                          <span className="truncate">{node.data.title}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-4 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-[#a1a1aa]">
              The run order is worked out from the edges: a task runs once everything feeding it
              has.
            </p>
          </aside>
        </div>

        {/* Status strip */}
        <div
          aria-live="polite"
          className="flex min-h-[34px] items-center justify-between gap-2 border-t border-white/10 bg-[#141416] px-4 py-1.5 font-mono text-[11px] text-[#a1a1aa]"
        >
          <span>{feedback ?? "Click any edge to disconnect · drag from a red port to connect"}</span>
          <span className="shrink-0 tabular-nums text-[#71717a]">
            {nodes.length} tasks · {edges.length} edges
          </span>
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
