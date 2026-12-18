"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  discoveries,
  INK_LETTERS,
  type DiscoveryId,
  type InkLetter,
} from "@/data/discoveries";
import { playSound, setSoundEnabledState, unlockAudio } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

export type ThemeMode = "light" | "dark";

export interface ChapterItem {
  id: string;
  label: string;
}

export interface LoupeState {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  dragging: boolean;
}

type LoupeListener = (state: LoupeState) => void;

interface PersistedSnapshot {
  theme: ThemeMode;
  soundEnabled: boolean;
  found: DiscoveryId[];
  letters: InkLetter[];
}

const DEFAULT_SNAPSHOT: PersistedSnapshot = {
  theme: "light",
  soundEnabled: true,
  found: [],
  letters: [],
};

const VALID_IDS = new Set<string>(discoveries.map((d) => d.id));
const VALID_LETTERS = new Set<string>(INK_LETTERS);

const storeListeners = new Set<() => void>();
let cachedSnapshot: PersistedSnapshot | null = null;

function readStorageSnapshot(): PersistedSnapshot {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;
  try {
    const rawTheme = window.localStorage.getItem("hasib-theme");
    const theme: ThemeMode = rawTheme === "dark" ? "dark" : "light";
    const rawSound = window.localStorage.getItem("hasib-sound");
    const soundEnabled = rawSound !== "0";

    let found: DiscoveryId[] = [];
    const rawFound = window.localStorage.getItem("hasib-found");
    if (rawFound) {
      const parsed = JSON.parse(rawFound);
      if (Array.isArray(parsed)) {
        found = parsed.filter((id): id is DiscoveryId => typeof id === "string" && VALID_IDS.has(id));
      }
    }

    let letters: InkLetter[] = [];
    const rawLetters = window.localStorage.getItem("hasib-ink");
    if (rawLetters) {
      const parsed = JSON.parse(rawLetters);
      if (Array.isArray(parsed)) {
        letters = parsed.filter((ch): ch is InkLetter => typeof ch === "string" && VALID_LETTERS.has(ch));
      }
    }

    return { theme, soundEnabled, found, letters };
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function getClientSnapshot(): PersistedSnapshot {
  if (!cachedSnapshot) {
    cachedSnapshot = readStorageSnapshot();
    setSoundEnabledState(cachedSnapshot.soundEnabled);
  }
  return cachedSnapshot;
}

function getServerSnapshot(): PersistedSnapshot {
  return DEFAULT_SNAPSHOT;
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function updatePersistedSnapshot(updater: (prev: PersistedSnapshot) => PersistedSnapshot) {
  const current = getClientSnapshot();
  const next = updater(current);
  cachedSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem("hasib-theme", next.theme);
      window.localStorage.setItem("hasib-sound", next.soundEnabled ? "1" : "0");
      window.localStorage.setItem("hasib-found", JSON.stringify(next.found));
      window.localStorage.setItem("hasib-ink", JSON.stringify(next.letters));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }
  setSoundEnabledState(next.soundEnabled);
  storeListeners.forEach((fn) => fn());
}

interface PortfolioContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (next: boolean) => void;
  toggleSound: () => void;
  xray: boolean;
  setXray: (next: boolean) => void;
  toggleXray: () => void;
  menuOpen: boolean;
  setMenuOpen: (next: boolean, opts?: { silent?: boolean }) => void;
  foundIds: DiscoveryId[];
  foundLetters: InkLetter[];
  lastDiscovery: DiscoveryId | null;
  unlockDiscovery: (id: DiscoveryId) => void;
  chapters: ChapterItem[];
  setChapters: (items: ChapterItem[]) => void;
  activeChapter: string;
  setActiveChapter: (label: string) => void;
  scrollToTarget: (target: string | number) => void;
  publishLoupeState: (state: LoupeState) => void;
  subscribeLoupe: (listener: LoupeListener) => () => void;
  getLoupeState: () => LoupeState;
  prefersReducedMotion: boolean;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const INITIAL_LOUPE: LoupeState = {
  active: false,
  x: -999,
  y: -999,
  radius: 150,
  dragging: false,
};

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const snap = useSyncExternalStore(subscribeStore, getClientSnapshot, getServerSnapshot);

  const [xray, setXrayState] = useState(false);
  const [menuOpen, setMenuOpenState] = useState(false);
  const [lastDiscovery, setLastDiscovery] = useState<DiscoveryId | null>(null);
  const [chapters, setChapters] = useState<ChapterItem[]>([{ id: "top", label: "Intro" }]);
  const [activeChapter, setActiveChapter] = useState("Intro");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const loupeStateRef = useRef<LoupeState>(INITIAL_LOUPE);
  const loupeListenersRef = useRef(new Set<LoupeListener>());
  const lastHoveredElementRef = useRef<Element | null>(null);
  const prevPathnameRef = useRef<string | null>(null);
  const discoveryTimerRef = useRef<number | null>(null);

  const xrayRef = useRef(false);
  const menuOpenRef = useRef(false);

  // Sync theme attribute & <meta name="theme-color"> without transition smear
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    void root.offsetHeight;
    if (snap.theme === "dark") {
      root.dataset.theme = "dark";
    } else {
      delete root.dataset.theme;
    }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
      meta.content = xray
        ? snap.theme === "dark"
          ? "#f1f1ee"
          : "#0b0c10"
        : snap.theme === "dark"
          ? "#0f0f11"
          : "#f4f4f2";
    }
    const raf = requestAnimationFrame(() => {
      root.classList.remove("theme-switching");
    });
    return () => cancelAnimationFrame(raf);
  }, [snap.theme, xray]);

  // Sync X-ray class to <html>
  useEffect(() => {
    xrayRef.current = xray;
    document.documentElement.classList.toggle("xray", xray);
  }, [xray]);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  // Track prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Initialize Lenis smooth scrolling + GSAP ScrollTrigger bridge
  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  // Pause Lenis while drawer is open
  useEffect(() => {
    if (menuOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [menuOpen]);

  // Reset scroll on route change (navigation sound is owned once by TransitionProvider)
  useEffect(() => {
    if (prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      window.scrollTo({ top: 0, behavior: "auto" });
      ScrollTrigger.refresh();
    }
    prevPathnameRef.current = pathname;
  }, [pathname]);

  // Unlock discovery helper
  const unlockDiscovery = useCallback((id: DiscoveryId) => {
    let newlyUnlocked = false;
    let totalCount = 0;

    updatePersistedSnapshot((prev) => {
      if (prev.found.includes(id)) {
        totalCount = prev.found.length;
        return prev;
      }
      newlyUnlocked = true;
      const nextFound = [...prev.found, id];
      totalCount = nextFound.length;
      return { ...prev, found: nextFound };
    });

    if (!newlyUnlocked) return;

    setLastDiscovery(id);
    if (discoveryTimerRef.current) {
      window.clearTimeout(discoveryTimerRef.current);
    }
    discoveryTimerRef.current = window.setTimeout(() => {
      setLastDiscovery(null);
    }, 3200);

    if (totalCount === discoveries.length) {
      playSound("all");
      void import("@/lib/fireworks").then(({ launchFireworks }) => launchFireworks());
    } else {
      playSound("found");
    }
  }, []);

  // Global delegated UI sounds & audio unlock
  useEffect(() => {
    const interactiveSelector =
      'a, button, summary, [role="button"], input[type="radio"], input[type="checkbox"], [data-sound-tick]';

    const onPointerDown = (e: PointerEvent) => {
      unlockAudio();
      if (e.button !== 0) return;
      const target = e.target instanceof Element ? e.target.closest(interactiveSelector) : null;
      if (!target) return;
      playSound("click", target);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = e.target instanceof Element ? e.target.closest(interactiveSelector) : null;
      if (target === lastHoveredElementRef.current) return;
      lastHoveredElementRef.current = target;
      if (target) {
        playSound("tick", target);
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target || !target.matches(":focus-visible")) return;
      if (target.matches(interactiveSelector)) {
        playSound("tick", target);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      unlockAudio();
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (
        target.matches("input, textarea, select") &&
        !(target instanceof HTMLInputElement && (target.type === "checkbox" || target.type === "radio"))
      ) {
        return;
      }
      if (target.closest(interactiveSelector)) {
        playSound("click", target);
      }
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("focusin", onFocusIn, { passive: true });
    document.addEventListener("keydown", onKeyDown, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      const changed = snap.theme !== next;
      updatePersistedSnapshot((prev) => ({ ...prev, theme: next }));
      if (changed) {
        unlockDiscovery("theme");
      }
    },
    [snap.theme, unlockDiscovery]
  );

  const toggleTheme = useCallback(() => {
    setTheme(snap.theme === "dark" ? "light" : "dark");
  }, [setTheme, snap.theme]);

  const setSoundEnabled = useCallback((next: boolean) => {
    updatePersistedSnapshot((prev) => ({ ...prev, soundEnabled: next }));
    if (next) {
      unlockAudio();
      playSound("on");
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled(!snap.soundEnabled);
  }, [setSoundEnabled, snap.soundEnabled]);

  const setXray = useCallback(
    (next: boolean) => {
      if (xrayRef.current === next) return;
      xrayRef.current = next;
      setXrayState(next);
      playSound(next ? "xrayOn" : "xrayOff");
      if (next) {
        unlockDiscovery("xray");
      }
    },
    [unlockDiscovery]
  );

  const toggleXray = useCallback(() => {
    setXray(!xrayRef.current);
  }, [setXray]);

  const setMenuOpen = useCallback(
    (next: boolean, opts?: { silent?: boolean }) => {
      if (menuOpenRef.current === next) return;
      menuOpenRef.current = next;
      setMenuOpenState(next);
      if (!opts?.silent) {
        playSound(next ? "open" : "close");
      }
      if (next) {
        unlockDiscovery("menu");
      }
    },
    [unlockDiscovery]
  );

  const scrollToTarget = useCallback(
    (target: string | number) => {
      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(target, { duration: 0.9 });
        return;
      }
      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: prefersReducedMotion ? "auto" : "smooth" });
      } else {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    },
    [prefersReducedMotion]
  );

  const publishLoupeState = useCallback((state: LoupeState) => {
    loupeStateRef.current = state;
    loupeListenersRef.current.forEach((fn) => fn(state));
  }, []);

  const subscribeLoupe = useCallback((listener: LoupeListener) => {
    loupeListenersRef.current.add(listener);
    return () => {
      loupeListenersRef.current.delete(listener);
    };
  }, []);

  const getLoupeState = useCallback(() => loupeStateRef.current, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      theme: snap.theme,
      setTheme,
      toggleTheme,
      soundEnabled: snap.soundEnabled,
      setSoundEnabled,
      toggleSound,
      xray,
      setXray,
      toggleXray,
      menuOpen,
      setMenuOpen,
      foundIds: snap.found,
      foundLetters: snap.letters,
      lastDiscovery,
      unlockDiscovery,
      chapters,
      setChapters,
      activeChapter,
      setActiveChapter,
      scrollToTarget,
      publishLoupeState,
      subscribeLoupe,
      getLoupeState,
      prefersReducedMotion,
    }),
    [
      snap.theme,
      snap.soundEnabled,
      snap.found,
      snap.letters,
      setTheme,
      toggleTheme,
      setSoundEnabled,
      toggleSound,
      xray,
      setXray,
      toggleXray,
      menuOpen,
      setMenuOpen,
      lastDiscovery,
      unlockDiscovery,
      chapters,
      activeChapter,
      scrollToTarget,
      publishLoupeState,
      subscribeLoupe,
      getLoupeState,
      prefersReducedMotion,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within PortfolioProvider");
  }
  return ctx;
}
