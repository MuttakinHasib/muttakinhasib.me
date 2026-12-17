"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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

type MinimalNodeData = {
  stage: number;
  activeStage: number;
  onRun?: () => void;
};

type MinimalEdgeData = {
  lit: boolean;
  animatePacket: boolean;
};

const CARD_SHADOW =
  "shadow-[0_2px_6px_rgba(18,18,20,0.05),0_14px_30px_-18px_rgba(18,18,20,0.18)]";

function FrontendCard({ data, selected }: NodeProps<Node<MinimalNodeData>>) {
  const lit = Boolean(selected) || data.activeStage === 1;
  return (
    <div
      className={`w-[218px] rounded-[12px] border bg-[var(--paper)] p-3.5 text-[var(--ink)] transition-[border-color,box-shadow] duration-200 ${CARD_SHADOW} ${
        lit ? "border-[var(--accent)]" : "border-[var(--line)]"
      }`}
    >
      <div className="flex items-center justify-between font-mono text-[9.5px] text-[var(--steel)]">
        <span className="text-[var(--accent)]">01 · FRONTEND</span>
        <span>120 fps</span>
      </div>
      <div className="mt-1.5 font-display text-[15px] font-semibold leading-tight">
        React Flow and Konva
      </div>
      <div className="mt-1 font-mono text-[10px] text-[var(--ink-2)]">
        Next.js, TypeScript, Monaco
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[var(--paper)] !bg-[var(--accent)]"
      />
    </div>
  );
}

function BackendCard({ data, selected }: NodeProps<Node<MinimalNodeData>>) {
  const lit = Boolean(selected) || data.activeStage === 2;
  return (
    <div
      className={`w-[218px] rounded-[12px] border bg-[var(--paper)] p-3.5 text-[var(--ink)] transition-[border-color,box-shadow] duration-200 ${CARD_SHADOW} ${
        lit ? "border-[var(--accent)]" : "border-[var(--line)]"
      }`}
    >
      <div className="flex items-center justify-between font-mono text-[9.5px] text-[var(--steel)]">
        <span className="text-[var(--accent)]">02 · BACKEND</span>
        <span>1 query / pg</span>
      </div>
      <div className="mt-1.5 font-display text-[15px] font-semibold leading-tight">
        NestJS and PostgreSQL
      </div>
      <div className="mt-1 font-mono text-[10px] text-[var(--ink-2)]">
        Redis, BullMQ, Kubernetes
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[var(--paper)] !bg-[var(--accent)]"
      />
    </div>
  );
}

function ShippedCard({ data, selected }: NodeProps<Node<MinimalNodeData>>) {
  const lit = Boolean(selected) || data.activeStage === 3;
  return (
    <div
      className={`w-[228px] rounded-[12px] border bg-[var(--paper)] p-4 text-[var(--ink)] transition-[border-color,box-shadow] duration-200 ${CARD_SHADOW} ${
        lit ? "border-[var(--accent)]" : "border-[var(--ink)]/30"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-[var(--paper)] !bg-[var(--accent)]"
      />
      <div className="flex items-center justify-between font-mono text-[9.5px]">
        <span className="text-[var(--accent)]">03 · PRODUCTION</span>
        <span className="text-[var(--steel)]">7+ years</span>
      </div>
      <div className="mt-1.5 font-display text-[16px] font-semibold leading-tight">
        100M+ user scale
      </div>
      <div className="mt-1 font-mono text-[10px] text-[var(--ink-2)]">
        ImagineArt, Hashmato, cocoding.ai
      </div>
      <div className="nodrag nopan mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => data.onRun?.()}
          className="pressable rounded-full bg-[var(--ink)] px-3 py-1 font-mono text-[10px] text-[var(--paper)] hover:bg-[var(--accent)] hover:text-white"
        >
          Run ▶
        </button>
        <Link
          href="/work"
          className="font-mono text-[10px] text-[var(--ink-2)] underline underline-offset-4 hover:text-[var(--accent)]"
        >
          All work ↗
        </Link>
      </div>
    </div>
  );
}

function CleanEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<Edge<MinimalEdgeData>>) {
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
          strokeOpacity: lit ? 0.9 : 0.25,
          strokeWidth: lit ? 1.8 : 1.3,
        }}
      />
      {animatePacket && (
        <circle r={lit ? "3.2" : "2.4"} fill="var(--accent)" fillOpacity={lit ? "1" : "0.75"}>
          <animateMotion dur={lit ? "1.1s" : "2.4s"} repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
}

const nodeTypes = {
  frontendCard: FrontendCard,
  backendCard: BackendCard,
  shippedCard: ShippedCard,
};

const edgeTypes = {
  cleanEdge: CleanEdge,
};

const POSITIONS = {
  fe: { x: 20, y: 40 },
  be: { x: 20, y: 190 },
  ship: { x: 330, y: 108 },
};

const FIT_VIEW_OPTIONS = { padding: 0.18, maxZoom: 1.05 };

const INITIAL_NODES: Node<MinimalNodeData>[] = [
  { id: "fe", type: "frontendCard", position: POSITIONS.fe, data: { stage: 1, activeStage: 0 } },
  { id: "be", type: "backendCard", position: POSITIONS.be, data: { stage: 2, activeStage: 0 } },
  { id: "ship", type: "shippedCard", position: POSITIONS.ship, data: { stage: 3, activeStage: 0 } },
];

const INITIAL_EDGES: Edge<MinimalEdgeData>[] = [
  { id: "e-fe-ship", source: "fe", target: "ship", type: "cleanEdge", data: { lit: false, animatePacket: true } },
  { id: "e-be-ship", source: "be", target: "ship", type: "cleanEdge", data: { lit: false, animatePacket: true } },
];

function MinimalFlowInner() {
  const { fitView } = useReactFlow();
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  useModifierWheelZoom({ containerRef: canvasWrapRef, minZoom: 0.35, maxZoom: 1.15 });
  const { prefersReducedMotion, unlockDiscovery } = usePortfolio();
  const [activeStage, setActiveStage] = useState(0);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const timersRef = useRef<number[]>([]);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<MinimalNodeData>>(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge<MinimalEdgeData>>(INITIAL_EDGES);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const runPulse = useCallback(() => {
    clearTimers();
    setActiveStage(1);
    playSound("scan");
    timersRef.current.push(
      window.setTimeout(() => {
        setActiveStage(2);
        playSound("tick");
      }, 220),
      window.setTimeout(() => {
        setActiveStage(3);
        playSound("found");
      }, 460),
      window.setTimeout(() => {
        setActiveStage(0);
      }, 1500)
    );
  }, [clearTimers]);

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
        data: { ...n.data, activeStage, onRun: runPulse },
      }))
    );
    setEdges((prev) =>
      prev.map((e) => ({
        ...e,
        data: { lit: activeStage > 0, animatePacket: !prefersReducedMotion },
      }))
    );
  }, [activeStage, prefersReducedMotion, runPulse, setEdges, setNodes]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            type: "cleanEdge",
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

  const reset = () => {
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setActiveStage(0);
    playSound("tick");
    window.requestAnimationFrame(() => fitView({ ...FIT_VIEW_OPTIONS, duration: 240 }));
  };

  return (
    <div
      ref={canvasWrapRef}
      data-no-lens="true"
      className="hero-flow-surface relative h-[340px] w-full bg-transparent sm:h-[400px] lg:h-[460px]"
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
        minZoom={0.35}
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
            Drag a card or pull a wire.
          </span>
          <button
            type="button"
            onClick={reset}
            className="pressable rounded-full border border-[var(--line)] bg-[var(--paper)]/90 px-2.5 py-1 font-mono text-[10px] text-[var(--steel)] hover:text-[var(--ink)]"
          >
            Reset
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}

/**
 * Variant 03: Ultra-Minimal 3-Node Unboxed React Flow.
 */
export function HeroVariantMinimalFlow() {
  return (
    <ReactFlowProvider>
      <MinimalFlowInner />
    </ReactFlowProvider>
  );
}
