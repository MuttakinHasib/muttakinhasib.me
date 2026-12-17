export type SoundPreset =
  | "tick"
  | "click"
  | "grab"
  | "chapter"
  | "lens"
  | "lensOff"
  | "xrayOn"
  | "xrayOff"
  | "open"
  | "close"
  | "nav"
  | "found"
  | "all"
  | "scan"
  | "burst"
  | "on";

const RATE_LIMIT_MS: Partial<Record<SoundPreset, number>> = {
  tick: 45,
  click: 50,
  burst: 70,
  scan: 80,
  grab: 120,
  chapter: 300,
};

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabledFlag = true;
const lastPlayedAt = new Map<SoundPreset, number>();

export function setSoundEnabledState(enabled: boolean) {
  soundEnabledFlag = enabled;
}

export function isSoundEnabledState(): boolean {
  return soundEnabledFlag;
}

function getContext(): { ctx: AudioContext; master: GainNode } | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.55;
    masterGain.connect(audioCtx.destination);
  }
  if (!masterGain) return null;
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return { ctx: audioCtx, master: masterGain };
}

export function unlockAudio() {
  if (!soundEnabledFlag) return;
  const ready = getContext();
  if (!ready) return;
  if (ready.ctx.state === "suspended") {
    void ready.ctx.resume().catch(() => {});
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = 2 * Math.random() - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function vibrateMobile(pattern: number | number[]) {
  if (typeof window === "undefined") return;
  if (!window.matchMedia?.("(pointer: coarse)").matches) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Ignore blocked vibration calls
  }
}

function tone(
  ctx: AudioContext,
  master: GainNode,
  now: number,
  opts: {
    type?: OscillatorType;
    f: number;
    to?: number;
    dur: number;
    gain: number;
    at?: number;
    attack?: number;
    lp?: number;
  },
) {
  const start = now + (opts.at ?? 0);
  const osc = ctx.createOscillator();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.f, start);
  if (opts.to !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), start + opts.dur);
  }

  const env = ctx.createGain();
  env.gain.setValueAtTime(1e-4, start);
  env.gain.exponentialRampToValueAtTime(
    Math.max(1e-4, opts.gain),
    start + (opts.attack ?? 0.002),
  );
  env.gain.exponentialRampToValueAtTime(1e-4, start + opts.dur);

  let tail: AudioNode = osc;
  if (opts.lp !== undefined) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = opts.lp;
    osc.connect(filter);
    tail = filter;
  }

  tail.connect(env);
  env.connect(master);
  osc.start(start);
  osc.stop(start + opts.dur + 0.03);
}

function noise(
  ctx: AudioContext,
  master: GainNode,
  now: number,
  opts: {
    type?: BiquadFilterType;
    f?: number;
    to?: number;
    q?: number;
    dur: number;
    gain: number;
    at?: number;
    attack?: number;
  },
) {
  const start = now + (opts.at ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = opts.type ?? "bandpass";
  filter.frequency.setValueAtTime(opts.f ?? 2000, start);
  if (opts.to !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.to), start + opts.dur);
  }
  filter.Q.value = opts.q ?? 1;

  const env = ctx.createGain();
  env.gain.setValueAtTime(1e-4, start);
  env.gain.exponentialRampToValueAtTime(
    Math.max(1e-4, opts.gain),
    start + (opts.attack ?? 0.002),
  );
  env.gain.exponentialRampToValueAtTime(1e-4, start + opts.dur);

  src.connect(filter);
  filter.connect(env);
  env.connect(master);

  // Randomize start offset inside the 1s white-noise buffer so repeated clicks feel organic
  src.start(start, 0.4 * Math.random());
  src.stop(start + opts.dur + 0.03);
}

export function playSound(preset: SoundPreset, target?: EventTarget | null) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!soundEnabledFlag || document.hidden) return;
  if (target instanceof Element && target.closest("[data-silent]")) return;

  const nowMs = performance.now();
  const minGap = RATE_LIMIT_MS[preset] ?? 30;
  const prev = lastPlayedAt.get(preset);
  if (prev !== undefined && nowMs - prev < minGap) return;
  lastPlayedAt.set(preset, nowMs);

  const ready = getContext();
  if (!ready) return;
  const { ctx, master } = ready;
  const t = ctx.currentTime + 0.001;

  try {
    switch (preset) {
      case "tick": {
        const jitter = 1 + (Math.random() - 0.5) * 0.1;
        noise(ctx, master, t, { dur: 0.012, gain: 0.06, type: "highpass", f: 5000 });
        tone(ctx, master, t, { f: 2600 * jitter, to: 1900 * jitter, dur: 0.022, gain: 0.03 });
        break;
      }

      case "click": {
        noise(ctx, master, t, { dur: 0.018, gain: 0.14, type: "bandpass", f: 2800, q: 0.8 });
        tone(ctx, master, t, { f: 200, to: 80, dur: 0.06, gain: 0.22 });
        vibrateMobile(8);
        break;
      }

      case "grab": {
        noise(ctx, master, t, { dur: 0.012, gain: 0.09, type: "highpass", f: 4000 });
        tone(ctx, master, t, { f: 1100, to: 420, dur: 0.04, gain: 0.1 });
        vibrateMobile(6);
        break;
      }

      case "open": {
        tone(ctx, master, t, { f: 180, to: 70, dur: 0.07, gain: 0.18 });
        noise(ctx, master, t, {
          dur: 0.3,
          gain: 0.08,
          type: "lowpass",
          f: 300,
          to: 3600,
          attack: 0.05,
        });
        break;
      }

      case "close": {
        noise(ctx, master, t, {
          dur: 0.26,
          gain: 0.07,
          type: "lowpass",
          f: 3200,
          to: 260,
          attack: 0.02,
        });
        tone(ctx, master, t, { at: 0.22, f: 160, to: 70, dur: 0.06, gain: 0.16 });
        break;
      }

      case "lens": {
        tone(ctx, master, t, { f: 280, to: 120, dur: 0.045, gain: 0.18 });
        noise(ctx, master, t, { dur: 0.02, gain: 0.1, type: "bandpass", f: 2200 });
        tone(ctx, master, t, { at: 0.075, f: 360, to: 170, dur: 0.05, gain: 0.2 });
        noise(ctx, master, t, { at: 0.075, dur: 0.02, gain: 0.1, type: "bandpass", f: 3000 });
        break;
      }

      case "lensOff": {
        tone(ctx, master, t, { f: 240, to: 110, dur: 0.04, gain: 0.12 });
        noise(ctx, master, t, { dur: 0.015, gain: 0.07, type: "bandpass", f: 2400 });
        break;
      }

      case "xrayOn": {
        tone(ctx, master, t, { type: "square", f: 110, dur: 0.07, gain: 0.05, lp: 900 });
        noise(ctx, master, t, { dur: 0.02, gain: 0.1, type: "bandpass", f: 2600 });
        tone(ctx, master, t, { at: 0.05, f: 640, to: 1480, dur: 0.11, gain: 0.03 });
        vibrateMobile([10, 18, 10]);
        break;
      }

      case "xrayOff": {
        tone(ctx, master, t, { type: "square", f: 95, dur: 0.06, gain: 0.045, lp: 800 });
        noise(ctx, master, t, { dur: 0.02, gain: 0.09, type: "bandpass", f: 2200 });
        tone(ctx, master, t, { at: 0.04, f: 1300, to: 560, dur: 0.11, gain: 0.028 });
        break;
      }

      case "nav": {
        noise(ctx, master, t, {
          dur: 0.5,
          gain: 0.09,
          type: "bandpass",
          f: 500,
          to: 2600,
          q: 0.7,
          attack: 0.08,
        });
        tone(ctx, master, t, { f: 140, to: 60, dur: 0.3, gain: 0.07, attack: 0.03 });
        break;
      }

      case "chapter": {
        tone(ctx, master, t, { f: 1400, to: 1000, dur: 0.03, gain: 0.04 });
        noise(ctx, master, t, { dur: 0.01, gain: 0.04, type: "highpass", f: 3000 });
        break;
      }

      case "scan": {
        tone(ctx, master, t, { f: 3200, to: 2500, dur: 0.014, gain: 0.022 });
        noise(ctx, master, t, { dur: 0.008, gain: 0.035, type: "highpass", f: 6000 });
        break;
      }

      case "found": {
        tone(ctx, master, t, { f: 1318.5, dur: 0.22, gain: 0.07, attack: 0.005 });
        tone(ctx, master, t, { type: "triangle", f: 1318.5, dur: 0.22, gain: 0.025 });
        tone(ctx, master, t, { at: 0.13, f: 1975.5, dur: 0.42, gain: 0.06, attack: 0.005 });
        tone(ctx, master, t, { at: 0.13, type: "triangle", f: 1975.5, dur: 0.42, gain: 0.02 });
        vibrateMobile([12, 24, 16]);
        break;
      }

      case "all": {
        const notes = [1318.5, 1661.2, 1975.5, 2637];
        notes.forEach((f, idx) => {
          const at = 0.11 * idx;
          const dur = idx === notes.length - 1 ? 0.9 : 0.34;
          tone(ctx, master, t, { at, f, dur, gain: 0.06, attack: 0.005 });
          tone(ctx, master, t, { at, type: "triangle", f, dur, gain: 0.02 });
        });
        vibrateMobile([15, 24, 15, 24, 22]);
        break;
      }

      case "burst": {
        tone(ctx, master, t, {
          f: 150 * (1 + (Math.random() - 0.5) * 0.3),
          to: 55,
          dur: 0.18,
          gain: 0.12,
        });
        noise(ctx, master, t, { dur: 0.12, gain: 0.07, type: "lowpass", f: 1800, to: 300 });
        for (let i = 0; i < 5; i++) {
          noise(ctx, master, t, {
            at: 0.08 + 0.45 * Math.random(),
            dur: 0.012,
            gain: 0.03,
            type: "highpass",
            f: 4500 + 2500 * Math.random(),
          });
        }
        break;
      }

      case "on": {
        tone(ctx, master, t, { f: 880, dur: 0.09, gain: 0.05 });
        tone(ctx, master, t, { at: 0.09, f: 1320, dur: 0.16, gain: 0.05 });
        break;
      }
    }
  } catch {
    // Ignore transient Web Audio errors
  }
}
