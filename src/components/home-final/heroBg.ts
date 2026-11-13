/**
 * Hero background candidates (pick with ?bg=1..5 while we choose one).
 * A canvas behind the hero copy and the product window; the text never moves.
 *
 *   1 signal  a viewer graph that keeps drawing from the right
 *   2 map     the Nordics as a dot map, cities going live in red
 *   3 pulse   a pixel field; a pulse leaves the overlay in the stream every few seconds
 *   4 scan    25 stream tiles, a red line checks them row by row
 *   5 cmds    real campaign chat commands drifting, one caught in red
 *
 * "calm" (reduced motion) draws one still frame. Runs only while on screen.
 */
export type HeroBg = 1 | 2 | 3 | 4 | 5;

const rgba = (a: number) => `rgba(232,57,74,${a})`;
const ink = (dark: boolean, a: number) => (dark ? `rgba(246,246,246,${a})` : `rgba(15,16,18,${a})`);

type Ctx = { ctx: CanvasRenderingContext2D; W: number; H: number; t: number; dark: boolean; mx: number | null; my: number | null; anchor: () => DOMRect | null; host: DOMRect };
type Scene = { init?: (c: Ctx) => unknown; draw: (c: Ctx, s: any) => void };

let dotsData: { ratio: number; dots: [number, number][]; cities: [number, number][] } | null = null;

const SCENES: Record<HeroBg, Scene> = {
  1: {
    init: ({ W }) => {
      const pts: number[] = []; let v = 0.5;
      for (let i = 0; i < Math.ceil(W / 10) + 2; i++) { v = Math.min(0.85, Math.max(0.2, v + (Math.random() - 0.48) * 0.06)); pts.push(v); }
      return { pts, v, acc: 0 };
    },
    draw: ({ ctx, W, H, dark }, s) => {
      const step = 10;
      s.acc += 0.45;
      while (s.acc >= step) { s.acc -= step; s.v = Math.min(0.85, Math.max(0.22, s.v + (Math.random() - 0.47) * 0.07)); s.pts.push(s.v); s.pts.shift(); }
      const top = 150, h = 300, y = (v: number) => top + h - v * h, x = (i: number) => i * step - s.acc;
      ctx.strokeStyle = ink(dark, 0.05); ctx.lineWidth = 1;
      for (let k = 0; k < 4; k++) { const yy = top + (h / 3) * k; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
      ctx.beginPath(); s.pts.forEach((v: number, i: number) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
      ctx.lineTo(x(s.pts.length - 1), H); ctx.lineTo(x(0), H); ctx.closePath(); ctx.fillStyle = rgba(0.045); ctx.fill();
      ctx.beginPath(); s.pts.forEach((v: number, i: number) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
      ctx.strokeStyle = rgba(0.5); ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke();
      const i = Math.min(s.pts.length - 1, Math.round((W - 60 + s.acc) / step));
      ctx.fillStyle = rgba(1); ctx.beginPath(); ctx.arc(x(i), y(s.pts[i]), 3.5, 0, 7); ctx.fill();
    },
  },
  2: {
    init: ({ W }) => {
      // The dot map sits in the right gutter beside the headline.
      // Large and to the right: the hero only has ~200px above the product
      // window, so northern Norway, Sweden and Finland show above it.
      const h = 620, w = h * (dotsData?.ratio ?? 0.71), x0 = W - w - 10, y0 = 6;
      return { x0, y0, w, h, cities: (dotsData?.cities ?? []).map(() => ({ next: Math.random() * 4, life: 0 })) };
    },
    draw: ({ ctx, t, dark }, s) => {
      if (!dotsData) return;
      ctx.fillStyle = ink(dark, 0.14);
      for (const [u, v] of dotsData.dots) { ctx.beginPath(); ctx.arc(s.x0 + u * s.w, s.y0 + v * s.h, 1.3, 0, 7); ctx.fill(); }
      dotsData.cities.forEach(([u, v], i) => {
        const c = s.cities[i], px = s.x0 + u * s.w, py = s.y0 + v * s.h;
        if (t > c.next && c.life <= 0) c.life = 1;
        if (c.life <= 0) return;
        c.life -= 0.006; if (c.life <= 0) c.next = t + 2 + Math.random() * 5;
        const k = 1 - c.life;
        ctx.fillStyle = rgba(Math.min(1, c.life * 3)); ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill();
        if (k < 0.5) { ctx.strokeStyle = rgba((0.5 - k) * 1.2); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, 3 + k * 40, 0, 7); ctx.stroke(); }
      });
    },
  },
  3: {
    draw: ({ ctx, W, H, t, dark, mx, my, anchor, host }) => {
      // The pulse starts at the overlay inside the hero stream.
      const a = anchor();
      const ox = a ? a.left + a.width / 2 - host.left : W * 0.2, oy = a ? a.top + a.height / 2 - host.top : H * 0.7;
      const gap = 16, period = 4.2, band = 70, r = (t % period) * 380, maxR = Math.hypot(W, H);
      for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
        const off = Math.abs(Math.hypot(x - ox, y - oy) - r);
        const red = off < band ? (1 - off / band) * (1 - r / maxR) * 0.85 : 0;
        if (red > 0.02) { ctx.fillStyle = rgba(red); ctx.fillRect(x - 1.5, y - 1.5, 3, 3); continue; }
        let al = 0.08;
        if (mx != null && my != null) { const m = Math.hypot(x - mx, y - my); if (m < 120) al += (1 - m / 120) * 0.25; }
        ctx.fillStyle = ink(dark, al); ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    },
  },
  4: {
    init: ({ W }) => {
      // Two narrow columns of stream tiles in the side gutters, clear of the
      // headline; the scan line runs across both.
      const cols = 2, rows = 6, cw = 52, ch = (cw * 9) / 16 + 6;
      return { cols, rows, cw, ch, xs: [24, W - 24 - cols * cw], y0: 40 };
    },
    draw: ({ ctx, W, t, dark }, s) => {
      const k = (t % 6) / 6, total = s.ch * s.rows, ly = s.y0 + Math.min(1, k / 0.8) * total;
      for (const x0 of s.xs) for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.cols; c++) {
        const x = x0 + c * s.cw, y = s.y0 + r * s.ch;
        ctx.fillStyle = ink(dark, 0.035); ctx.fillRect(x + 2.5, y + 2.5, s.cw - 5, s.ch - 5);
        ctx.strokeStyle = ink(dark, 0.1); ctx.lineWidth = 1; ctx.strokeRect(x + 2.5, y + 2.5, s.cw - 5, s.ch - 5);
        if (ly > y + s.ch * 0.6 && k < 0.95) {
          ctx.strokeStyle = rgba(0.85); ctx.lineWidth = 1.5; const cx = x + s.cw / 2, cy = y + s.ch / 2;
          ctx.beginPath(); ctx.moveTo(cx - 4, cy); ctx.lineTo(cx - 1, cy + 3); ctx.lineTo(cx + 5, cy - 4); ctx.stroke();
        }
      }
      if (k < 0.8) for (const x0 of s.xs) {
        ctx.fillStyle = rgba(0.06); ctx.fillRect(x0, ly - 22, s.cw * s.cols, 22);
        ctx.strokeStyle = rgba(0.75); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0 - 8, ly); ctx.lineTo(x0 + s.cw * s.cols + 8, ly); ctx.stroke();
      }
    },
  },
  5: {
    init: ({ W, H }) => {
      const words = ["!samsung", "!glorious", "!komplett", "!saily", "!shure", "!logitech", "!foodora", "!steelseries", "!kristiania", "!norstat"];
      const items: { x: number; y: number; v: number; w: string; hot: number }[] = [];
      const cols = Math.floor(W / 160), top = Math.min(H, 520);
      for (let c = 0; c < cols; c++) for (let j = 0; j < 3; j++) items.push({ x: 30 + c * 160 + (j % 2) * 34, y: Math.random() * top, v: 6 + Math.random() * 6, w: words[(c * 3 + j) % words.length], hot: 0 });
      return { items, next: 1, top };
    },
    draw: ({ ctx, t, dark }, s) => {
      ctx.font = "600 15px Manrope, system-ui, sans-serif";
      if (t > s.next) { const c = s.items.filter((i: any) => i.y > 40 && i.y < s.top - 40); const p = c[Math.floor(Math.random() * c.length)]; if (p) p.hot = 1; s.next = t + 1.4; }
      for (const i of s.items) {
        i.y -= i.v / 60; if (i.y < -20) i.y = s.top + 20;
        if (i.hot > 0) i.hot -= 0.008;
        const a = i.hot > 0 ? Math.min(1, i.hot * 2) : 0;
        ctx.fillStyle = a > 0 ? rgba(0.25 + a * 0.7) : ink(dark, 0.1);
        ctx.fillText(i.w, i.x, i.y);
      }
    },
  },
};

export function startHeroBg(canvas: HTMLCanvasElement, bg: HeroBg, calm: boolean, anchorEl: HTMLElement | null): () => void {
  const ctx = canvas.getContext("2d");
  const host = canvas.parentElement;
  if (!ctx || !host) return () => {};
  const scene = SCENES[bg];
  let W = 0, H = 0, state: unknown = null, raf = 0, on = false, alive = true;
  let mx: number | null = null, my: number | null = null;
  const t0 = performance.now();
  const dark = () => document.documentElement.classList.contains("dark");
  const c = (t: number): Ctx => ({ ctx, W, H, t, dark: dark(), mx, my, anchor: () => anchorEl?.getBoundingClientRect() ?? null, host: canvas.getBoundingClientRect() });
  const frame = (now: number) => {
    if (!alive) return;
    ctx.clearRect(0, 0, W, H);
    scene.draw(c((now - t0) / 1000), state);
    if (on && !calm) raf = requestAnimationFrame(frame);
  };
  const size = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state = scene.init ? scene.init(c(0)) : {};
    frame(performance.now());
  };
  const ready = bg === 2 && !dotsData ? fetch("/home/nordic-dots.json").then((r) => r.json()).then((d) => { dotsData = d; }) : Promise.resolve();
  const ro = new ResizeObserver(() => ready.then(size));
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(frame); });
  io.observe(canvas);
  const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  const leave = () => { mx = my = null; };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  return () => {
    alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave);
  };
}
