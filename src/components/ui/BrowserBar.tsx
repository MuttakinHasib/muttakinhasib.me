import React from "react";

type BrowserBarProps = {
  /** Text shown in the address field, e.g. "imagine.art". */
  label: string;
  /** When set, the address field links out to the live product. */
  href?: string;
};

const LIGHTS = ["#ff5f57", "#febc2e", "#28c840"] as const;

function Lock() {
  return (
    <svg
      width="9"
      height="11"
      viewBox="0 0 9 11"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0 opacity-60"
    >
      <path d="M4.5 0A2.6 2.6 0 0 0 1.9 2.6V4.4H1.4A1.4 1.4 0 0 0 0 5.8v3.8A1.4 1.4 0 0 0 1.4 11h6.2A1.4 1.4 0 0 0 9 9.6V5.8a1.4 1.4 0 0 0-1.4-1.4h-.5V2.6A2.6 2.6 0 0 0 4.5 0Zm0 1.3c.76 0 1.3.55 1.3 1.3v1.8H3.2V2.6c0-.75.54-1.3 1.3-1.3Z" />
    </svg>
  );
}

const FIELD =
  "flex h-[26px] min-w-0 max-w-full items-center justify-center gap-1.5 rounded-[8px] bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] px-3 text-[12px] leading-none font-medium tracking-[0.005em] text-[var(--ink-2)]";

/** Safari-style toolbar: traffic lights, centred address field, balanced right edge. */
export function BrowserBar({ label, href }: BrowserBarProps) {
  const content = (
    <>
      <Lock />
      <span className="truncate">{label}</span>
    </>
  );

  return (
    <div className="grid h-[44px] grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-3 border-b border-[var(--line)] bg-[var(--paper)] px-3.5">
      <div className="flex items-center gap-2" aria-hidden="true">
        {LIGHTS.map((color) => (
          <span
            key={color}
            className="h-3 w-3 rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.18)]"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className={`${FIELD} w-[min(46vw,320px)] transition-[background-color,transform] duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--ink)_10%,transparent)] active:scale-[0.96] motion-reduce:active:scale-100`}
        >
          {content}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        <div className={`${FIELD} w-[min(46vw,320px)]`}>{content}</div>
      )}

      <div aria-hidden="true" />
    </div>
  );
}
