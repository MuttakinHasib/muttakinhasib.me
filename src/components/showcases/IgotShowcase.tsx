"use client";

import React, { useMemo, useState } from "react";
import { Bot, LayoutGrid, Settings } from "lucide-react";
import { HandNudge } from "@/components/ui/HandNudge";
import { playSound } from "@/lib/sound";

interface TaskSpec {
  id: string;
  order: number;
  layer: number;
  kind: "agent" | "tool";
  name: string;
  l1: string;
  l2: string;
  color: string;
  x: number;
  y: number;
  saving?: boolean;
}

const BASE_TASKS: TaskSpec[] = [
  { id: "collect", order: 1, layer: 1, kind: "tool", name: "Follow-up", l1: "Ask the recruiter", l2: "for the details", color: "#8ab4ff", x: 38, y: 266 },
  { id: "ocr", order: 2, layer: 2, kind: "tool", name: "File upload (OCR)", l1: "Read the job", l2: "description PDF", color: "#e6a03a", x: 222, y: 186 },
  { id: "search", order: 3, layer: 2, kind: "agent", name: "Search online", l1: "Find the letter", l2: "template and tone", color: "#b4a2ff", x: 222, y: 344 },
  { id: "write", order: 4, layer: 3, kind: "agent", name: "Start Writing", l1: "Draft the letter", l2: "from tasks 1 to 3", color: "#94cc7a", x: 406, y: 266 },
  { id: "mail", order: 5, layer: 4, kind: "tool", name: "Send Mail", l1: "Email the letter", l2: "as a PDF", color: "#8ab4ff", x: 590, y: 120 },
  { id: "meeting", order: 6, layer: 4, kind: "tool", name: "Meeting", l1: "Book a welcome", l2: "call for day one", color: "#8ab4ff", x: 590, y: 266 },
];

const TELEGRAM_TASK: TaskSpec = {
  id: "telegram",
  order: 7,
  layer: 4,
  kind: "tool",
  name: "Telegram",
  l1: "Tell the recruiter",
  l2: "it has gone out",
  color: "#8ab4ff",
  x: 590,
  y: 412,
};

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const dx = Math.max(36, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

export function IgotShowcase({ mode = "compact" }: { mode?: "compact" | "expanded" }) {
  const [telegramState, setTelegramState] = useState<"saving" | "saved" | "none">("saving");
  const [compactLayout, setCompactLayout] = useState(false);
  const [ragStage, setRagStage] = useState(6);

  const tasks = useMemo<TaskSpec[]>(() => {
    const base = BASE_TASKS.map((t) =>
      compactLayout ? { ...t, y: Math.round(t.y * 0.92 + 12) } : t
    );
    if (telegramState === "none") return base;
    return [
      ...base,
      {
        ...TELEGRAM_TASK,
        y: compactLayout ? Math.round(TELEGRAM_TASK.y * 0.92 + 12) : TELEGRAM_TASK.y,
        saving: telegramState === "saving",
      },
    ];
  }, [compactLayout, telegramState]);

  const byId = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  const edges: [string, string][] = useMemo(() => {
    const list: [string, string][] = [
      ["collect", "ocr"],
      ["collect", "search"],
      ["ocr", "write"],
      ["search", "write"],
      ["write", "mail"],
      ["write", "meeting"],
    ];
    if (telegramState !== "none") list.push(["write", "telegram"]);
    return list;
  }, [telegramState]);

  const toggleOptimisticTelegram = () => {
    if (telegramState !== "none") {
      setTelegramState("none");
      playSound("tick");
      return;
    }
    setTelegramState("saving");
    playSound("burst");
    window.setTimeout(() => {
      setTelegramState("saved");
      playSound("found");
    }, 650);
  };

  const CARD_W = 144;
  const CARD_H = 92;

  return (
    <div
      data-no-lens="true"
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(244,241,232,0.09) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
      className="relative flex h-full w-full min-w-0 flex-col justify-between gap-2 overflow-hidden rounded-[12px] border border-[var(--line)] bg-[#141416] p-3 text-[#f4f1e8] select-none"
    >
      <HandNudge label="Try Auto Layout" arrow="up-left" className="top-[58px] left-[27%]" />

      {/* Interactive SVG DAG + Run Order Panel matching Screenshot 5 */}
      <svg
        viewBox="0 0 1120 595"
        className="h-auto w-full"
        aria-label="iGOT.ai Studio Offer Letter Creation VA agent builder"
      >
        {/* Top Studio Chrome Pills */}
        <g>
          <rect x="38" y="18" width="236" height="36" rx="18" fill="#1b1b19" stroke="#2d2d2a" />
          <text x="56" y="41" fontSize="13" fontWeight="500" fill="#f4f1e8">
            Offer Letter Creation VA
          </text>
        </g>

        <g
          role="button"
          tabIndex={0}
          aria-pressed={compactLayout}
          aria-label="Toggle compact auto layout"
          onClick={() => {
            setCompactLayout((v) => !v);
            playSound("tick");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setCompactLayout((v) => !v);
              playSound("tick");
            }
          }}
          style={{ cursor: "pointer" }}
        >
          <rect
            x="286"
            y="18"
            width="136"
            height="36"
            rx="18"
            fill={compactLayout ? "#262624" : "#1b1b19"}
            stroke={compactLayout ? "var(--accent)" : "#2d2d2a"}
          />
          <LayoutGrid
            x={303}
            y={28.5}
            width={15}
            height={15}
            stroke="#f4f1e8"
            strokeWidth={1.6}
            absoluteStrokeWidth
            aria-hidden="true"
          />
          <text x="325" y="40.5" fontSize="12.5" fill="#f4f1e8">
            Auto Layout
          </text>
        </g>

        {/* Curved Bezier Edges */}
        {edges.map(([srcId, dstId]) => {
          const s = byId.get(srcId);
          const d = byId.get(dstId);
          if (!s || !d) return null;
          const x1 = s.x + CARD_W;
          const y1 = s.y + CARD_H / 2;
          const x2 = d.x;
          const y2 = d.y + CARD_H / 2;
          return (
            <g key={`${srcId}-${dstId}`}>
              <path
                d={bezier(x1, y1, x2, y2)}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeDasharray={d.saving ? "6 6" : undefined}
                opacity={d.saving ? 0.6 : 0.95}
              />
              <circle cx={x1} cy={y1} r="5" fill={s.color} />
              <circle
                cx={x2}
                cy={y2}
                r="5"
                fill="#141416"
                stroke={s.color}
                strokeWidth="2"
                opacity={d.saving ? 0.6 : 1}
              />
            </g>
          );
        })}

        {/* Task Cards */}
        {tasks.map((task) => {
          const isAgent = task.kind === "agent";
          const stroke = task.saving ? "#f4f1e8" : isAgent ? "#3fbf7f" : "#8ab4ff";
          const fill = task.saving ? "#1b1b19" : isAgent ? "#13231a" : "#141b29";
          return (
            <g key={task.id} opacity={task.saving ? 0.75 : 1}>
              <text x={task.x + 2} y={task.y - 10} fontSize="12" fill="#f4f1e8">
                {task.name}
              </text>
              <text
                x={task.x + CARD_W}
                y={task.y - 10}
                textAnchor="end"
                fontSize="11"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fill={task.saving ? "#9b9992" : stroke}
              >
                #{task.order}
              </text>
              <rect
                x={task.x}
                y={task.y}
                width={CARD_W}
                height={CARD_H}
                rx="12"
                fill={fill}
                stroke={stroke}
                strokeWidth="1.6"
                strokeDasharray={task.saving ? "6 5" : undefined}
              />
              <circle cx={task.x + 22} cy={task.y + 24} r="12" fill={stroke} fillOpacity="0.18" />
              {isAgent ? (
                <Bot
                  x={task.x + 15}
                  y={task.y + 17}
                  width={14}
                  height={14}
                  stroke={stroke}
                  strokeWidth={1.6}
                  absoluteStrokeWidth
                  aria-hidden="true"
                />
              ) : (
                <Settings
                  x={task.x + 15}
                  y={task.y + 17}
                  width={14}
                  height={14}
                  stroke={stroke}
                  strokeWidth={1.6}
                  absoluteStrokeWidth
                  aria-hidden="true"
                />
              )}
              <text
                x={task.x + 42}
                y={task.y + 28}
                fontSize="10.5"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fill="#9b9992"
              >
                {task.saving ? "saving…" : task.kind}
              </text>
              <text x={task.x + 12} y={task.y + 58} fontSize="11.5" fill="#f4f1e8">
                {task.l1}
              </text>
              <text x={task.x + 12} y={task.y + 76} fontSize="11" fill="#9b9992">
                {task.l2}
              </text>
            </g>
          );
        })}

        {/* Clickable + Circle Trigger under Start Writing */}
        {(() => {
          const write = byId.get("write");
          if (!write) return null;
          const px = write.x + CARD_W - 14;
          const py = write.y + CARD_H + 14;
          return (
            <g
              onClick={toggleOptimisticTelegram}
              role="button"
              tabIndex={0}
              aria-pressed={telegramState !== "none"}
              aria-label="Toggle optimistic Telegram task"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleOptimisticTelegram();
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <circle cx={px} cy={py} r="16" fill="none" stroke="#c8e65a" strokeOpacity="0.35" strokeWidth="5" />
              <circle cx={px} cy={py} r="12" fill="#c8e65a" />
              <path
                d={`M ${px - 5} ${py} h 10 M ${px} ${py - 5} v 10`}
                stroke="#121214"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          );
        })()}

        {/* Right Run Order Panel */}
        <g transform="translate(780, 92)">
          <rect width="305" height="420" rx="14" fill="#171716" stroke="#2d2d2a" />
          <text x="20" y="34" fontSize="13.5" fontWeight="600" fill="#f4f1e8">
            Run order
          </text>
          <text
            x="285"
            y="34"
            textAnchor="end"
            fontSize="11"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            fill="#9b9992"
          >
            from the edges
          </text>

          {tasks.map((task, idx) => {
            const ry = 76 + idx * 42;
            const prev = tasks[idx - 1];
            const layerBreak = prev && prev.layer !== task.layer;
            return (
              <g key={task.id} opacity={task.saving ? 0.72 : 1}>
                {layerBreak && <line x1="20" y1={ry - 21} x2="285" y2={ry - 21} stroke="#2a2a28" />}
                <circle
                  cx="32"
                  cy={ry}
                  r="11"
                  fill={task.saving ? "none" : "#f4f1e8"}
                  stroke={task.saving ? "#f4f1e8" : "none"}
                  strokeDasharray={task.saving ? "3 3" : undefined}
                />
                <text
                  x="32"
                  y={ry + 4}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fill={task.saving ? "#f4f1e8" : "#121214"}
                >
                  {task.order}
                </text>
                <circle
                  cx="55"
                  cy={ry}
                  r="3.5"
                  fill={task.kind === "agent" ? "#3fbf7f" : "#8ab4ff"}
                />
                <text x="66" y={ry + 4} fontSize="12" fill={task.saving ? "#9b9992" : "#f4f1e8"}>
                  {task.name}
                </text>
                <text
                  x="285"
                  y={ry + 4}
                  textAnchor="end"
                  fontSize="10.5"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fill="#9b9992"
                >
                  {task.saving ? "saving" : `layer ${task.layer}`}
                </text>
              </g>
            );
          })}

          <rect x="18" y="366" width="269" height="38" rx="19" fill="#262624" />
          <circle cx="38" cy="385" r="9" fill="#c8e65a" />
          <path d="M 33.5 385 l 3 3 l 5.5 -6" fill="none" stroke="#121214" strokeWidth="1.8" />
          <text x="56" y="389" fontSize="11.5" fill="#f4f1e8">
            Matches the edges on the canvas
          </text>
        </g>

        {/* Bottom Legend */}
        <g transform="translate(38, 558)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="11">
          <rect width="13" height="13" rx="3" fill="#13231a" stroke="#3fbf7f" strokeWidth="1.5" />
          <text x="20" y="11" fill="#f4f1e8">
            agent task
          </text>
          <rect x="120" width="13" height="13" rx="3" fill="#141b29" stroke="#8ab4ff" strokeWidth="1.5" />
          <text x="140" y="11" fill="#f4f1e8">
            tool task
          </text>
          <rect
            x="232"
            width="13"
            height="13"
            rx="3"
            fill="none"
            stroke="#f4f1e8"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <text x="252" y="11" fill="#9b9992">
            added, saving (click + under Start Writing)
          </text>
        </g>
      </svg>

      {mode === "expanded" && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono text-[10px] text-[#9b9992]">
          <span>23 task-node types · React Flow DAG synced with backend execution</span>
          <div className="flex items-center gap-1">
            <span>6-stage RAG:</span>
            {[1, 2, 3, 4, 5, 6].map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={st <= ragStage}
                aria-label={`Set RAG pipeline to stage ${st} of 6`}
                onClick={() => setRagStage(st)}
                className={`pressable inline-flex size-6 cursor-pointer items-center justify-center rounded-full border text-[10px] ${
                  st <= ragStage
                    ? "border-[var(--accent-fill)] bg-[var(--accent-fill)] text-white"
                    : "border-white/20 text-[#9b9992] [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/45 [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
