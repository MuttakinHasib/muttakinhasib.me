"use client";

import React, { createContext, forwardRef, useCallback, useContext, useEffect, useRef } from "react";
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { playSound } from "@/lib/sound";
import { profile } from "@/data/profile";
import { getCapabilityBySlug } from "@/data/capabilities";
import { getCaseStudy } from "@/data/case-studies";

export const SAME_PAGE_EVENT = "hasib:same-page";

const IRIS_EASING = "cubic-bezier(0.77, 0, 0.175, 1)";

interface TransitionContextValue {
  navigate: (href: string, origin?: { x: number; y: number }) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigate: () => {},
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

function getRouteLabel(href: string): string {
  const path = href.split("?")[0].split("#")[0] || "/";
  if (path === "/") return "Intro";
  if (path === "/work") return "Work";
  if (path.startsWith("/work/")) {
    const study = getCaseStudy(path.slice("/work/".length));
    return study?.shortTitle ?? "Case Study";
  }
  if (path === "/capabilities") return "Capabilities";
  if (path.startsWith("/capabilities/")) {
    const cap = getCapabilityBySlug(path.slice("/capabilities/".length));
    return cap?.shortTitle ?? "Capability";
  }
  if (path === "/about") return "About";
  if (path === "/notes") return "Notes";
  if (path.startsWith("/notes/")) return "Note";
  if (path === "/start-project") return "Start a project";
  if (path === "/contact") return "Contact";
  return "";
}

function computeCornerRadius(x: number, y: number): number {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 8;
}

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { prefersReducedMotion, scrollToTarget, setMenuOpen } = usePortfolio();

  const veilRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const inFlightRef = useRef(false);
  const originRef = useRef({ x: 0, y: 0 });
  const prevPathRef = useRef(pathname);

  const navigate = useCallback(
    (href: string, origin?: { x: number; y: number }) => {
      const veil = veilRef.current;
      playSound("nav");

      if (!veil || prefersReducedMotion || inFlightRef.current) {
        router.push(href);
        return;
      }

      const pt = origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      originRef.current = pt;
      inFlightRef.current = true;

      if (labelRef.current) {
        labelRef.current.textContent = getRouteLabel(href);
      }

      // Cancel any previous fill:forwards WAAPI clip-path animations cleanly
      veil.getAnimations().forEach((anim) => anim.cancel());

      veil.style.visibility = "visible";
      veil.style.pointerEvents = "auto";
      veil.style.clipPath = `circle(0px at ${pt.x}px ${pt.y}px)`;
      const radius = computeCornerRadius(pt.x, pt.y);

      const cover = veil.animate(
        [
          { clipPath: `circle(0px at ${pt.x}px ${pt.y}px)` },
          { clipPath: `circle(${radius}px at ${pt.x}px ${pt.y}px)` },
        ],
        {
          duration: 320,
          easing: IRIS_EASING,
          fill: "forwards",
        },
      );

      let pushed = false;
      const commit = () => {
        if (pushed) return;
        pushed = true;
        // Hold full coverage as inline style before cancelling cover animation
        veil.style.clipPath = `circle(${radius}px at ${pt.x}px ${pt.y}px)`;
        cover.cancel();
        if (document.documentElement.classList.contains("menu-open")) {
          setMenuOpen(false, { silent: true });
        }
        router.push(href);
      };

      cover.finished.then(commit, commit);
      window.setTimeout(commit, 900);
    },
    [prefersReducedMotion, router, setMenuOpen],
  );

  // Reveal the incoming page once usePathname() settles
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const veil = veilRef.current;
    if (!veil || !inFlightRef.current) return;

    const pt = originRef.current;
    const radius = computeCornerRadius(pt.x, pt.y);

    const timer = window.setTimeout(() => {
      veil.getAnimations().forEach((anim) => anim.cancel());

      const finishReveal = () => {
        veil.getAnimations().forEach((anim) => anim.cancel());
        veil.style.clipPath = "circle(0px at 50% 50%)";
        veil.style.visibility = "hidden";
        veil.style.pointerEvents = "none";
        inFlightRef.current = false;
        const mainEl = document.getElementById("main-content");
        mainEl?.focus({ preventScroll: true });
      };

      veil
        .animate(
          [
            { clipPath: `circle(${radius}px at ${pt.x}px ${pt.y}px)` },
            { clipPath: `circle(0px at ${pt.x}px ${pt.y}px)` },
          ],
          {
            duration: 360,
            easing: IRIS_EASING,
            fill: "forwards",
          },
        )
        .finished.then(finishReveal, finishReveal);
    }, 40);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Intercept all internal local <a> clicks app-wide so every Link gets the circular iris transition
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as Element | null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      if (
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-transition") ||
        (anchor.target && anchor.target !== "_self")
      ) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || !rawHref.startsWith("/") || rawHref.startsWith("//")) return;
      if (rawHref.includes("#") || /\.[a-z0-9]{2,5}(\?.*)?$/i.test(rawHref)) return;

      const targetPath = rawHref.split("?")[0];
      if (targetPath === pathname) {
        e.preventDefault();
        e.stopPropagation();
        playSound("nav");
        const menuWasOpen = document.documentElement.classList.contains("menu-open");
        if (menuWasOpen) setMenuOpen(false);
        window.dispatchEvent(new CustomEvent(SAME_PAGE_EVENT));
        window.setTimeout(
          () => scrollToTarget(0),
          menuWasOpen ? (prefersReducedMotion ? 160 : 420) : 0,
        );
        return;
      }

      // Intercept in capture phase BEFORE Next.js <Link> or MenuDrawer onClick runs
      e.preventDefault();
      e.stopPropagation();

      // Keyboard-activated links report (0, 0); anchor iris to link center instead
      let x = e.clientX;
      let y = e.clientY;
      if (x === 0 && y === 0) {
        const r = anchor.getBoundingClientRect();
        x = Math.round(r.left + r.width / 2);
        y = Math.round(r.top + r.height / 2);
      }

      navigate(rawHref, { x, y });
    };

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [navigate, pathname, prefersReducedMotion, scrollToTarget, setMenuOpen]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}

      {/* Full-screen circular iris page transition veil (z-[135]: covers page & chrome, below preloader) */}
      <div
        ref={veilRef}
        aria-hidden="true"
        data-no-lens="true"
        className="pointer-events-none fixed inset-0 z-[135] grid place-items-center bg-[var(--ink)] text-[var(--paper)]"
        style={{
          visibility: "hidden",
          clipPath: "circle(0px at 50% 50%)",
        }}
      >
        <span className="flex flex-col items-center gap-3">
          <span className="font-sans text-2xl font-semibold tracking-[-0.03em]">
            <span>{profile.wordmark}</span>
            <span className="text-[var(--accent)]">.</span>
          </span>
          <span ref={labelRef} className="measure text-[var(--paper)]/60" />
        </span>
      </div>
    </TransitionContext.Provider>
  );
}

type TransitionLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> &
  LinkProps & {
    href: string;
  };

export const TransitionLink = forwardRef<HTMLAnchorElement, TransitionLinkProps>(
  function TransitionLink({ href, children, onClick, ...rest }, ref) {
    if (!(href.startsWith("/") && !href.startsWith("//"))) {
      return (
        <a ref={ref} href={href} onClick={onClick} {...rest}>
          {children}
        </a>
      );
    }

    return (
      <Link ref={ref} href={href} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  },
);
