interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function launchFireworks() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:260;";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }
  ctx.scale(dpr, dpr);

  const cs = getComputedStyle(document.documentElement);
  const colors = [
    cs.getPropertyValue("--accent").trim() || "#ff3e3e",
    cs.getPropertyValue("--ink").trim() || "#121214",
    cs.getPropertyValue("--paper").trim() || "#f4f4f2",
    cs.getPropertyValue("--accent-deep").trim() || "#c62828",
    cs.getPropertyValue("--steel").trim() || "#62626a",
  ];
  const particles: Particle[] = [];
  const centers = [
    { x: window.innerWidth * 0.3, y: window.innerHeight * 0.35 },
    { x: window.innerWidth * 0.7, y: window.innerHeight * 0.32 },
    { x: window.innerWidth * 0.5, y: window.innerHeight * 0.48 },
  ];

  for (const center of centers) {
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.14;
      const speed = 1.8 + Math.random() * 4.8;
      particles.push({
        x: center.x,
        y: center.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        life: 0,
        maxLife: 65 + Math.random() * 35,
        color: colors[i % colors.length],
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  let raf = 0;
  const step = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let alive = 0;
    for (const p of particles) {
      if (p.life >= p.maxLife) continue;
      alive++;
      p.life += 1;
      p.vy += 0.085;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    if (alive > 0) {
      raf = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(raf);
      canvas.remove();
    }
  };

  raf = requestAnimationFrame(step);
}
