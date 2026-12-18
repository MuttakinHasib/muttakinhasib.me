"use client";

import { HandNudge } from "@/components/ui/HandNudge";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Handle,
  Position,
  BaseEdge,
  getBezierPath,
  useNodesState,
  useReactFlow,
  type Node,
  type Edge,
  type NodeProps,
  type EdgeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { playSound } from "@/lib/sound";
import { useModifierWheelZoom } from "@/hooks/useModifierWheelZoom";
import { useCoarsePointer } from "@/hooks/useCoarsePointer";

type TableId = "todo_tags" | "todos" | "tags" | "lists" | "sessions" | "users";

interface ColumnSpec {
  name: string;
  type: string;
  key?: "pk" | "fk";
  fkTarget?: TableId;
}

interface TableSpec {
  id: TableId;
  schema: "public";
  columns: ColumnSpec[];
  references: TableId[];
  referencedBy: TableId[];
  keysSummary: string;
  joinSql: string;
  pos: { x: number; y: number };
  rows: Record<string, string | boolean>[];
}

const TABLES: Record<TableId, TableSpec> = {
  todo_tags: {
    id: "todo_tags",
    schema: "public",
    columns: [
      { name: "todo_id", type: "uuid", key: "fk", fkTarget: "todos" },
      { name: "tag_id", type: "uuid", key: "fk", fkTarget: "tags" },
    ],
    references: ["todos", "tags"],
    referencedBy: [],
    keysSummary: "todo_id (fk), tag_id (fk)",
    joinSql: `SELECT todos.title, tags.name AS tag_name
FROM todo_tags
JOIN todos ON todos.id = todo_tags.todo_id
JOIN tags  ON tags.id  = todo_tags.tag_id
LIMIT 10;`,
    pos: { x: 0, y: 84 },
    rows: [
      { todo_id: "t_01", tag_id: "g_01" },
      { todo_id: "t_02", tag_id: "g_02" },
    ],
  },
  todos: {
    id: "todos",
    schema: "public",
    columns: [
      { name: "id", type: "uuid", key: "pk" },
      { name: "list_id", type: "uuid", key: "fk", fkTarget: "lists" },
      { name: "title", type: "text" },
      { name: "done", type: "boolean" },
    ],
    references: ["lists"],
    referencedBy: ["todo_tags"],
    keysSummary: "id (pk), list_id (fk)",
    joinSql: `SELECT todos.title, todos.done, lists.name AS list
FROM todos
JOIN lists ON lists.id = todos.list_id
LIMIT 10;`,
    pos: { x: 244, y: 0 },
    rows: [
      { id: "t_01", list_id: "l_10", title: "Buy oat milk", done: true },
      { id: "t_02", list_id: "l_11", title: "Write release notes", done: false },
      { id: "t_03", list_id: "l_10", title: "Book the dentist", done: false },
    ],
  },
  tags: {
    id: "tags",
    schema: "public",
    columns: [
      { name: "id", type: "uuid", key: "pk" },
      { name: "name", type: "text" },
    ],
    references: [],
    referencedBy: ["todo_tags"],
    keysSummary: "id (pk)",
    joinSql: `SELECT tags.name, COUNT(todo_tags.todo_id) AS items
FROM tags
LEFT JOIN todo_tags ON todo_tags.tag_id = tags.id
GROUP BY tags.id
LIMIT 10;`,
    pos: { x: 244, y: 176 },
    rows: [
      { id: "g_01", name: "personal" },
      { id: "g_02", name: "release" },
    ],
  },
  lists: {
    id: "lists",
    schema: "public",
    columns: [
      { name: "id", type: "uuid", key: "pk" },
      { name: "user_id", type: "uuid", key: "fk", fkTarget: "users" },
      { name: "name", type: "text" },
    ],
    references: ["users"],
    referencedBy: ["todos"],
    keysSummary: "id (pk), user_id (fk)",
    joinSql: `SELECT lists.name, users.name AS owner, COUNT(todos.id) AS tasks
FROM lists
JOIN users ON users.id = lists.user_id
LEFT JOIN todos ON todos.list_id = lists.id
GROUP BY lists.id, users.name
LIMIT 10;`,
    pos: { x: 488, y: 0 },
    rows: [
      { id: "l_10", user_id: "u_9f", name: "Daily Errands" },
      { id: "l_11", user_id: "u_9f", name: "Release v2.4" },
    ],
  },
  sessions: {
    id: "sessions",
    schema: "public",
    columns: [
      { name: "id", type: "uuid", key: "pk" },
      { name: "user_id", type: "uuid", key: "fk", fkTarget: "users" },
      { name: "expires_at", type: "timestamp" },
    ],
    references: ["users"],
    referencedBy: [],
    keysSummary: "id (pk), user_id (fk)",
    joinSql: `SELECT sessions.id, sessions.expires_at, users.email
FROM sessions
JOIN users ON users.id = sessions.user_id
LIMIT 10;`,
    pos: { x: 488, y: 152 },
    rows: [
      { id: "s_01", user_id: "u_9f", expires_at: "2026-12-24 18:00" },
      { id: "s_02", user_id: "u_4c", expires_at: "2026-12-23 09:30" },
    ],
  },
  users: {
    id: "users",
    schema: "public",
    columns: [
      { name: "id", type: "uuid", key: "pk" },
      { name: "email", type: "text" },
      { name: "name", type: "text" },
    ],
    references: [],
    referencedBy: ["lists", "sessions"],
    keysSummary: "id (pk)",
    joinSql: `SELECT users.name, users.email, COUNT(lists.id) AS lists
FROM users
LEFT JOIN lists ON lists.user_id = users.id
GROUP BY users.id
LIMIT 10;`,
    pos: { x: 732, y: 74 },
    rows: [
      { id: "u_9f", email: "hasib@cocoding.ai", name: "Muttakin Hasib" },
      { id: "u_4c", email: "alex@studio.dev", name: "Alex Mercer" },
    ],
  },
};

const TABLE_LIST: TableId[] = [
  "users",
  "sessions",
  "lists",
  "todos",
  "tags",
  "todo_tags",
];

const FK_LINKS: {
  id: string;
  source: TableId;
  sourceCol: string;
  target: TableId;
  targetCol: string;
}[] = [
  { id: "fk-tt-todo", source: "todo_tags", sourceCol: "todo_id", target: "todos", targetCol: "id" },
  { id: "fk-tt-tag", source: "todo_tags", sourceCol: "tag_id", target: "tags", targetCol: "id" },
  { id: "fk-todo-list", source: "todos", sourceCol: "list_id", target: "lists", targetCol: "id" },
  { id: "fk-list-user", source: "lists", sourceCol: "user_id", target: "users", targetCol: "id" },
  { id: "fk-sess-user", source: "sessions", sourceCol: "user_id", target: "users", targetCol: "id" },
];

const DB_TOKENS = {
  bgCanvas: "#0d0d0e",
  bgBar: "#141416",
  bgSurface: "#18181b",
  bgSurfaceHead: "#1f1f23",
  bgInput: "#0f0f11",
  borderSubtle: "#2a2a2f",
  borderHover: "#3f3f46",
  textPrimary: "#f4f4f5",
  textSecondary: "#d4d4d8",
  textMuted: "#94949c",
  accent: "#f4f4f5",
  fkOut: "#7eb6ff",
  fkIn: "#e5a94e",
  match: "#c7f36b",
} as const;

const FIT_OPTIONS = { padding: 0.36, maxZoom: 0.68 } as const;

type NodeRole = "idle" | "selected" | "references" | "referencedBy" | "dimmed";

interface DbNodeData extends Record<string, unknown> {
  table: TableSpec;
  role: NodeRole;
  query: string;
  onToggle: (id: TableId) => void;
}

const SQL_KEYWORDS = new Set([
  "SELECT",
  "FROM",
  "JOIN",
  "LEFT",
  "ON",
  "AS",
  "GROUP",
  "BY",
  "LIMIT",
  "COUNT",
]);

function highlightSql(sql: string): React.ReactNode {
  return sql.split("\n").map((line, lIdx) => (
    <div key={lIdx} className="whitespace-pre">
      {line.split(/(\b[A-Z]+\b)/).map((part, pIdx) =>
        SQL_KEYWORDS.has(part) ? (
          <span key={pIdx} style={{ color: DB_TOKENS.fkOut }}>
            {part}
          </span>
        ) : (
          <span key={pIdx}>{part}</span>
        )
      )}
    </div>
  ));
}

function SmallIcon({
  kind,
  className = "",
}: {
  kind: "table" | "key" | "link" | "search" | "layout" | "copy" | "check";
  className?: string;
}) {
  const p = {
    width: 12,
    height: 12,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.45,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: `shrink-0 ${className}`,
  };
  switch (kind) {
    case "table":
      return (
        <svg {...p}>
          <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
          <path d="M2 6h12M6.5 6v7.5" />
        </svg>
      );
    case "key":
      return (
        <svg {...p}>
          <circle cx="5.5" cy="8" r="2.5" />
          <path d="M8 8h6M12 8v2.2M14 8v1.6" />
        </svg>
      );
    case "link":
      return (
        <svg {...p}>
          <path d="M6.5 9.5l3-3M5.5 11.5l-1 1a2.1 2.1 0 0 1-3-3l1.5-1.5a2.1 2.1 0 0 1 3 0M10.5 4.5l1-1a2.1 2.1 0 0 1 3 3L13 8a2.1 2.1 0 0 1-3 0" />
        </svg>
      );
    case "search":
      return (
        <svg {...p}>
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" />
        </svg>
      );
    case "layout":
      return (
        <svg {...p}>
          <rect x="2" y="2.5" width="4.5" height="4" rx="1" />
          <rect x="9.5" y="9.5" width="4.5" height="4" rx="1" />
          <path d="M6.5 4.5h3v5" />
        </svg>
      );
    case "copy":
      return (
        <svg {...p}>
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.2" />
          <path d="M10.5 5.5V3.7A1.2 1.2 0 0 0 9.3 2.5H3.7A1.2 1.2 0 0 0 2.5 3.7v5.6a1.2 1.2 0 0 0 1.2 1.2h1.8" />
        </svg>
      );
    case "check":
      return (
        <svg {...p}>
          <path d="M3.2 8.4L6.4 11.6L12.8 4.8" />
        </svg>
      );
  }
}

function DbTableNode({ data }: NodeProps<Node<DbNodeData, "dbTable">>) {
  const { table, role, query, onToggle } = data;
  const q = query.trim().toLowerCase();

  const borderColor =
    role === "selected"
      ? DB_TOKENS.accent
      : role === "references"
        ? DB_TOKENS.fkOut
        : role === "referencedBy"
          ? DB_TOKENS.fkIn
          : DB_TOKENS.borderSubtle;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={role === "selected"}
      aria-label={`Inspect ${table.id} table`}
      onClick={() => onToggle(table.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle(table.id);
        }
      }}
      style={{
        backgroundColor: DB_TOKENS.bgSurface,
        borderColor,
        color: DB_TOKENS.textPrimary,
      }}
      className={`w-[180px] cursor-pointer rounded-[8px] border transition-[opacity,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
        role === "dimmed" ? "opacity-28" : "opacity-100"
      }`}
    >
      <div
        style={{
          backgroundColor: DB_TOKENS.bgSurfaceHead,
          borderColor: DB_TOKENS.borderSubtle,
        }}
        className="flex items-center justify-between rounded-t-[7px] border-b px-2.5 py-1.5"
      >
        <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium">
          <SmallIcon kind="table" className="text-[#94949c]" />
          {table.id}
        </span>
        <span
          style={{ color: DB_TOKENS.textMuted }}
          className="font-mono text-[9.5px]"
        >
          {table.schema}
        </span>
      </div>

      <div className="divide-y divide-white/[0.06] py-0.5">
        {table.columns.map((col) => {
          const matched = q.length > 0 && col.name.toLowerCase().includes(q);
          const colColor = matched
            ? DB_TOKENS.match
            : col.key === "pk"
              ? DB_TOKENS.fkIn
              : col.key === "fk"
                ? DB_TOKENS.fkOut
                : DB_TOKENS.textSecondary;
          return (
            <div
              key={col.name}
              className="relative flex items-center justify-between px-2.5 py-1 font-mono text-[10px]"
            >
              {col.key === "pk" && (
                <Handle
                  id={col.name}
                  type="target"
                  position={Position.Left}
                  style={{
                    backgroundColor: DB_TOKENS.fkIn,
                    borderColor: DB_TOKENS.bgCanvas,
                  }}
                  className="!-left-[4px] !h-[7px] !w-[7px] !border"
                />
              )}
              {col.key === "fk" && (
                <Handle
                  id={col.name}
                  type="source"
                  position={Position.Right}
                  style={{
                    backgroundColor: DB_TOKENS.fkOut,
                    borderColor: DB_TOKENS.bgCanvas,
                  }}
                  className="!-right-[4px] !h-[7px] !w-[7px] !border"
                />
              )}

              <span
                style={{ color: colColor }}
                className={`flex items-center gap-1.5 ${
                  matched ? "font-semibold" : ""
                }`}
              >
                {col.key === "pk" ? (
                  <SmallIcon kind="key" />
                ) : col.key === "fk" ? (
                  <SmallIcon kind="link" />
                ) : (
                  <span className="inline-block w-3" aria-hidden="true" />
                )}
                <span>{col.name}</span>
              </span>
              <span
                style={{ color: DB_TOKENS.textMuted }}
                className="text-[9.5px]"
              >
                {col.type}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RelationEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps) {
  const [path] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });
  const tone = (data?.tone as string) || "idle";
  const stroke =
    tone === "references"
      ? DB_TOKENS.fkOut
      : tone === "referencedBy"
        ? DB_TOKENS.fkIn
        : "#52525b";

  return (
    <BaseEdge
      id={id}
      path={path}
      style={{
        stroke,
        strokeWidth: tone === "idle" ? 1.2 : 1.75,
        strokeDasharray: "4 3",
        opacity: tone === "dimmed" ? 0.14 : 0.85,
      }}
    />
  );
}

const NODE_TYPES = { dbTable: DbTableNode };
const EDGE_TYPES = { relEdge: RelationEdge };

function DatabaseStudioInner() {
  const [selectedId, setSelectedId] = useState<TableId | null>("todos");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"schema" | "data">("schema");
  const [copied, setCopied] = useState(false);

  const rf = useReactFlow();
  const copyTimerRef = useRef<number | null>(null);
  const activeTable = selectedId ? TABLES[selectedId] : null;
  const dataTable = TABLES[selectedId ?? "todos"];

  useEffect(
    () => () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const toggleTable = useCallback((id: TableId) => {
    playSound("tick");
    setSelectedId((cur) => (cur === id ? null : id));
  }, []);

  const roleFor = useCallback(
    (id: TableId): NodeRole => {
      const q = search.trim().toLowerCase();
      if (q) {
        const tbl = TABLES[id];
        const hit =
          tbl.id.includes(q) ||
          tbl.columns.some((c) => c.name.toLowerCase().includes(q));
        return hit ? "selected" : "dimmed";
      }
      if (!selectedId || !activeTable) return "idle";
      if (id === selectedId) return "selected";
      if (activeTable.references.includes(id)) return "references";
      if (activeTable.referencedBy.includes(id)) return "referencedBy";
      return "dimmed";
    },
    [search, selectedId, activeTable]
  );

  const initialNodes = useMemo<Node<DbNodeData, "dbTable">[]>(
    () =>
      TABLE_LIST.map((id) => ({
        id,
        type: "dbTable",
        position: TABLES[id].pos,
        data: {
          table: TABLES[id],
          role: "idle",
          query: "",
          onToggle: toggleTable,
        },
      })),
    [toggleTable]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const canvasWrapRef = React.useRef<HTMLDivElement | null>(null);
  useModifierWheelZoom({ containerRef: canvasWrapRef, minZoom: 0.35, maxZoom: 1.35 });
  const isCoarsePointer = useCoarsePointer();

  const viewNodes = useMemo(
    () =>
      nodes.map((n) => {
        const tid = n.id as TableId;
        return {
          ...n,
          data: {
            table: TABLES[tid],
            role: roleFor(tid),
            query: search,
            onToggle: toggleTable,
          },
        };
      }),
    [nodes, roleFor, search, toggleTable]
  );

  const edges = useMemo<Edge[]>(
    () =>
      FK_LINKS.map((fk) => {
        let tone: "idle" | "references" | "referencedBy" | "dimmed" = "idle";
        if (selectedId) {
          if (fk.source === selectedId) tone = "references";
          else if (fk.target === selectedId) tone = "referencedBy";
          else tone = "dimmed";
        }
        return {
          id: fk.id,
          source: fk.source,
          sourceHandle: fk.sourceCol,
          target: fk.target,
          targetHandle: fk.targetCol,
          type: "relEdge",
          data: { tone },
        };
      }),
    [selectedId]
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      rf.fitView({ ...FIT_OPTIONS, duration: 0 });
    }, 50);
    return () => window.clearTimeout(id);
  }, [rf, tab]);

  const handleOrganize = useCallback(() => {
    playSound("tick");
    setNodes((prev) =>
      prev.map((n) => ({ ...n, position: TABLES[n.id as TableId].pos }))
    );
    window.setTimeout(() => {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      rf.fitView({ ...FIT_OPTIONS, duration: reduced ? 0 : 220 });
    }, 30);
  }, [rf, setNodes]);

  const handleCopySql = useCallback(() => {
    if (!activeTable) return;
    playSound("tick");
    navigator.clipboard?.writeText(activeTable.joinSql).catch(() => {});
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
  }, [activeTable]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return dataTable.rows;
    return dataTable.rows.filter((r) =>
      Object.values(r).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [dataTable.rows, search]);

  return (
    <div
      data-no-lens="true"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setSearch("");
          setSelectedId(null);
        }
      }}
      className="relative overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--paper)]"
    >
      <HandNudge label="Switch views" arrow="up-left" className="top-[62px] left-4" />

      {/* Unified Flush Command Bar (cocoding indigo ramp, zero nested boxes) */}
      <div
        style={{
          backgroundColor: DB_TOKENS.bgBar,
          borderColor: DB_TOKENS.borderSubtle,
          color: DB_TOKENS.textPrimary,
        }}
        className="flex flex-wrap items-center justify-between gap-2.5 border-b px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Database Explorer view"
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                playSound("tick");
                const next = tab === "schema" ? "data" : "schema";
                setTab(next);
                const nextEl = e.currentTarget.querySelector<HTMLButtonElement>(
                  `button[data-tab="${next}"]`
                );
                nextEl?.focus();
              }
            }}
            style={{
              backgroundColor: DB_TOKENS.bgInput,
              borderColor: DB_TOKENS.borderSubtle,
            }}
            className="inline-flex items-center rounded-[7px] border p-0.5"
          >
            {(
              [
                ["schema", "Schema"],
                ["data", "Rows"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                data-tab={id}
                aria-selected={tab === id}
                tabIndex={tab === id ? 0 : -1}
                onClick={() => {
                  playSound("tick");
                  setTab(id);
                }}
                className={`cursor-pointer rounded-[5px] px-2.5 py-1 font-mono text-[11px] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
                  tab === id
                    ? "bg-[#f4f4f5] font-medium text-[#111111]"
                    : "text-[#94949c] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#f4f4f5]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label
            style={{
              backgroundColor: DB_TOKENS.bgInput,
              borderColor: DB_TOKENS.borderSubtle,
              color: DB_TOKENS.textMuted,
            }}
            className="flex items-center gap-1.5 rounded-[7px] border px-2.5 py-1 transition-[border-color,box-shadow] duration-150 focus-within:border-[#f4f4f5]/45 focus-within:ring-2 focus-within:ring-white/15"
          >
            <SmallIcon kind="search" />
            <span className="sr-only">Filter tables or columns</span>
            <input
              type="search"
              inputMode="search"
              enterKeyHint="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === "schema" ? "Search schema…" : "Filter rows…"}
              className="w-[140px] bg-transparent text-base text-[#f4f4f5] placeholder-[#94949c] outline-none focus-visible:outline-none sm:w-[175px] [@media(pointer:fine)]:sm:text-[11.5px]"
            />
          </label>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            style={{ color: DB_TOKENS.textMuted }}
            className="hidden items-center gap-3 font-mono text-[10px] sm:inline-flex"
          >
            <span className="flex items-center gap-1">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full"
                style={{ backgroundColor: DB_TOKENS.fkOut }}
              />
              FK out
            </span>
            <span className="flex items-center gap-1">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full"
                style={{ backgroundColor: DB_TOKENS.fkIn }}
              />
              FK in
            </span>
          </span>

          {tab === "schema" && (
            <button
              type="button"
              onClick={handleOrganize}
              style={{
                borderColor: DB_TOKENS.borderSubtle,
                color: DB_TOKENS.textPrimary,
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.11] active:scale-[0.96] motion-reduce:active:scale-100"
            >
              <SmallIcon kind="layout" />
              Organize
            </button>
          )}
        </div>
      </div>

      {/* Flush Indigo Stage (zoomed out cleanly with generous edge margin) */}
      {tab === "schema" ? (
        <div
          ref={canvasWrapRef}
          style={{ backgroundColor: DB_TOKENS.bgCanvas }}
          className="h-[360px] w-full"
        >
          <ReactFlow
            nodes={viewNodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onPaneClick={() => setSelectedId(null)}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            fitView
            fitViewOptions={FIT_OPTIONS}
            minZoom={0.35}
            maxZoom={1.35}
            zoomOnScroll={false}
            panOnScroll={false}
            zoomOnPinch={!isCoarsePointer}
            zoomOnDoubleClick={false}
            panOnDrag={false}
            nodesDraggable={!isCoarsePointer}
            nodesConnectable={!isCoarsePointer}
            preventScrolling={false}
            proOptions={{ hideAttribution: true }}
            style={{ backgroundColor: DB_TOKENS.bgCanvas }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1.05}
              color="rgba(244,241,232,0.12)"
            />
          </ReactFlow>
        </div>
      ) : (
        <div
          role="tabpanel"
          style={{
            backgroundColor: DB_TOKENS.bgCanvas,
            color: DB_TOKENS.textPrimary,
          }}
          className="min-h-[260px] overflow-x-auto overscroll-contain p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[12px] font-medium">
              public.{dataTable.id}
            </span>
            <span className="font-mono text-[10.5px] tabular-nums text-[#94949c]">
              {filteredRows.length} of {dataTable.rows.length} rows
            </span>
          </div>
          <table className="w-full border-collapse font-mono text-[11px]">
            <thead>
              <tr className="border-b border-white/10 text-left text-[#a1a1aa]">
                {dataTable.columns.map((c) => (
                  <th key={c.name} className="px-2.5 py-1.5 font-medium">
                    {c.name}{" "}
                    <span className="text-[9.5px] text-[#94949c]">{c.type}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredRows.map((row, rIdx) => (
                <tr key={rIdx} className="[@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.025]">
                  {dataTable.columns.map((c) => {
                    const val = String(row[c.name] ?? "");
                    return (
                      <td key={c.name} className="px-2.5 py-2 text-[#e4e4e7]">
                        {c.fkTarget ? (
                          <button
                            type="button"
                            onClick={() => {
                              playSound("tick");
                              setSelectedId(c.fkTarget!);
                            }}
                            className="pressable cursor-pointer text-[#93c5fd] underline decoration-[#93c5fd]/40 underline-offset-2 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[#93c5fd]"
                          >
                            {val}
                          </button>
                        ) : (
                          val
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Clean Warm-Paper Inspector Footer (horizontal table strip + 5/7 asymmetric split, zero nested boxes) */}
      <div className="border-t border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-4 sm:px-5">
        {/* 1. Compact Horizontal Table Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--line)] pb-3.5">
          {TABLE_LIST.map((tid) => {
            const tbl = TABLES[tid];
            const isSel = tid === selectedId;
            const isRef = activeTable?.references.includes(tid) ?? false;
            const isRefBy = activeTable?.referencedBy.includes(tid) ?? false;
            return (
              <button
                key={tid}
                type="button"
                aria-pressed={isSel}
                onClick={() => toggleTable(tid)}
                className={`tab-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
                  isSel
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                    : isRef
                      ? "border-[#3b82f6]/55 bg-[#3b82f6]/10 text-[var(--ink)]"
                      : isRefBy
                        ? "border-[#f59e0b]/55 bg-[#f59e0b]/10 text-[var(--ink)]"
                        : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
                }`}
              >
                <span>{tbl.id}</span>
                <span className="tabular-nums text-[9.5px] opacity-60">
                  {tbl.columns.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2. Asymmetric 5/7 Relations & Syntax-Highlighted SQL */}
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            {activeTable ? (
              <dl className="divide-y divide-[var(--line)] text-[12px]">
                <div className="flex items-baseline justify-between gap-3 py-1.5 first:pt-0">
                  <dt className="text-[var(--steel)]">Table</dt>
                  <dd className="font-mono font-medium text-[var(--ink)]">
                    public.{activeTable.id}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-1.5">
                  <dt className="flex items-center gap-1.5 text-[var(--steel)]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#3b82f6]" />
                    References
                  </dt>
                  <dd className="font-mono text-[var(--ink)]">
                    {activeTable.references.length
                      ? activeTable.references.join(", ")
                      : "none"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-1.5">
                  <dt className="flex items-center gap-1.5 text-[var(--steel)]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f59e0b]" />
                    Referenced by
                  </dt>
                  <dd className="font-mono text-[var(--ink)]">
                    {activeTable.referencedBy.length
                      ? activeTable.referencedBy.join(", ")
                      : "none"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 pt-1.5">
                  <dt className="text-[var(--steel)]">Keys</dt>
                  <dd className="text-right font-mono text-[11px] text-[var(--ink-2)]">
                    {activeTable.keysSummary}
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="space-y-1 py-1 text-[12px] text-[var(--ink-2)]">
                <p className="font-medium text-[var(--ink)]">No table selected</p>
                <p className="leading-[1.5]">
                  Click any table above or on the canvas to trace its foreign keys and generate its JOIN query.
                </p>
              </div>
            )}
          </div>

          <div className="md:col-span-7">
            <div
              style={{
                backgroundColor: DB_TOKENS.bgCanvas,
                borderColor: DB_TOKENS.borderSubtle,
              }}
              className="overflow-hidden rounded-[8px] border"
            >
              <div
                style={{
                  backgroundColor: DB_TOKENS.bgBar,
                  borderColor: DB_TOKENS.borderSubtle,
                }}
                className="flex items-center justify-between border-b px-3 py-1.5"
              >
                <span
                  style={{ color: DB_TOKENS.textMuted }}
                  className="font-mono text-[10px]"
                >
                  Generated JOIN query
                </span>
                {activeTable && (
                  <>
                    <span role="status" aria-live="polite" className="sr-only">
                      {copied ? "SQL query copied" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySql}
                      style={{ color: DB_TOKENS.textSecondary }}
                      className="pressable inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                    >
                      <SmallIcon kind={copied ? "check" : "copy"} />
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </>
                )}
              </div>
              <pre
                tabIndex={0}
                aria-label="Generated JOIN SQL query"
                style={{ color: DB_TOKENS.textPrimary }}
                className="overflow-x-auto overscroll-contain p-3 font-mono text-[11px] leading-[1.6]"
              >
                <code>
                  {activeTable
                    ? highlightSql(activeTable.joinSql)
                    : "-- select a table to inspect its foreign-key JOIN"}
                </code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CocodingDatabaseStudio() {
  return (
    <ReactFlowProvider>
      <DatabaseStudioInner />
    </ReactFlowProvider>
  );
}
