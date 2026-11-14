/**
 * Three background "action" candidates for the homepage, pick with ?fx=1..3
 * while we choose. Text never moves; this is all canvas behind or between it.
 *
 *  1 network   the 25 real streams from the campaign wall (live video, drawn
 *              cell by cell) drift in depth behind the dark scenes; red overlay
 *              frames light up on them as plays happen, a counter ticks.
 *  2 particles the Samsung overlay in the hero breaks into red particles on
 *              scroll; they fly down and form the Live wall grid, then the
 *              800,185 in the report.
 *  3 chat      real chat lines roll past in large faint type behind Build,
 *              Live and Report; brand commands are caught in red and fly into
 *              the panel.
 * Full motion only (HomeFinal decides). Each returns its cleanup.
 */
const RED = (a: number) => `rgba(232,57,74,${a})`;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** A canvas filling `host` (absolute, behind its content), redrawn every frame while visible. */
function hostCanvas(host: HTMLElement, cls: string, draw: (ctx: CanvasRenderingContext2D, W: number, H: number, t: number) => void, init?: (W: number, H: number) => void) {
  const c = document.createElement("canvas");
  c.className = `fx-canvas ${cls}`;
  c.setAttribute("aria-hidden", "true");
  host.prepend(c);
  const ctx = c.getContext("2d")!;
  let W = 0, H = 0, raf = 0, on = false;
  const t0 = performance.now();
  const size = () => {
    const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    init?.(W, H);
  };
  const loop = (now: number) => { if (!on) return; ctx.clearRect(0, 0, W, H); draw(ctx, W, H, (now - t0) / 1000); raf = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(size); ro.observe(c);
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); });
  io.observe(c);
  return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); c.remove(); };
}

/* ---------------- 1 network ---------------- */
export function fxNetwork(root: HTMLElement): () => void {
  const video = document.createElement("video");
  Object.assign(video, { src: "/home/samsung-s25-wall-loop.mp4", muted: true, loop: true, playsInline: true, autoplay: true, preload: "auto" });
  video.muted = true;
  video.play().catch(() => {});
  type Tile = { cell: number; x: number; y: number; z: number; hot: number };
  let counter = 1240;
  const scene = (host: HTMLElement, cls: string) => {
    let tiles: Tile[] = [], next = 0;
    const spawn = (W: number, H: number, z = Math.random()): Tile => ({ cell: Math.floor(Math.random() * 25), x: (Math.random() - 0.5) * W * 1.6, y: (Math.random() - 0.5) * H * 1.6, z: 0.15 + z * 0.85, hot: 0 });
    return hostCanvas(host, cls, (ctx, W, H, t) => {
      const ready = video.readyState >= 2;
      if (t > next) { const cand = tiles.filter((k) => k.z < 0.6 && k.hot <= 0); const p = cand[Math.floor(Math.random() * cand.length)]; if (p) { p.hot = 1; counter++; } next = t + 0.35 + Math.random() * 0.5; }
      tiles.sort((a, b) => b.z - a.z);
      for (const k of tiles) {
        k.z -= 0.0009;
        if (k.z < 0.12) Object.assign(k, spawn(W, H, 1));
        const s = 1 / k.z, w = 190 * s * 0.55, h = w * 9 / 16;
        const x = W / 2 + k.x * (1 / (k.z * 3)) - w / 2, y = H / 2 + k.y * (1 / (k.z * 3)) - h / 2;
        if (x > W || y > H || x + w < 0 || y + h < 0) continue;
        // Strongest at the edges, faint behind the text in the middle.
        const edge = clamp01(Math.abs(x + w / 2 - W / 2) / (W / 2));
        const a = (0.1 + clamp01(1 - k.z) * 0.5) * (0.25 + 0.75 * edge * edge);
        ctx.globalAlpha = a;
        if (ready) ctx.drawImage(video, (k.cell % 5) * 256, Math.floor(k.cell / 5) * 144, 256, 144, x, y, w, h);
        else { ctx.fillStyle = "#1a1b20"; ctx.fillRect(x, y, w, h); }
        ctx.globalAlpha = 1;
        if (k.hot > 0) {
          k.hot -= 0.012;
          ctx.strokeStyle = RED(Math.min(1, k.hot * 2)); ctx.lineWidth = Math.max(1.5, 2.2 * s * 0.3);
          ctx.strokeRect(x, y, w, h);
          ctx.fillStyle = RED(Math.min(1, k.hot * 2)); ctx.font = `700 ${Math.max(10, 11 * s * 0.4)}px Manrope, sans-serif`;
          ctx.fillText("Verified", x + 6, y - 6);
        }
      }
      ctx.font = "600 13px Manrope, sans-serif"; ctx.fillStyle = "rgba(255,255,255,.55)";
      const label = `${counter.toLocaleString("en-US")} plays verified`;
      ctx.fillText(label, W - ctx.measureText(label).width - 24, H - 22);
    }, (W, H) => { tiles = Array.from({ length: 46 }, () => spawn(W, H)); });
  };
  const cleanups: (() => void)[] = [];
  const trust = root.querySelector<HTMLElement>(".trust");
  const pin = root.querySelector<HTMLElement>(".hero__pin");
  if (trust) cleanups.push(scene(trust, "fx-net fx-net--trust"));
  if (pin) cleanups.push(scene(pin, "fx-net fx-net--hero"));
  return () => { cleanups.forEach((f) => f()); video.pause(); video.removeAttribute("src"); video.load(); };
}

/* ---------------- 2 particles ---------------- */
export function fxParticles(root: HTMLElement): () => void {
  const N = 1400;
  const spot = root.querySelector<HTMLElement>(".hp-spot");
  const wall = root.querySelector<HTMLElement>(".panel--live .wall");
  const num = root.querySelector<HTMLElement>(".panel--report .r-num");
  if (!spot || !wall || !num) return () => {};

  // Shape A: the overlay's bright pixels in the hero frame (x62 y398 w280 h262).
  let A: [number, number][] = [];
  const img = new Image();
  img.src = "/home/samsung-s25-stream-loop-1280.webp";
  img.onload = () => {
    const c = document.createElement("canvas"); c.width = 140; c.height = 131;
    const x = c.getContext("2d")!; x.drawImage(img, 62, 398, 280, 262, 0, 0, 140, 131);
    const d = x.getImageData(0, 0, 140, 131).data, pts: [number, number][] = [];
    for (let j = 0; j < 131; j += 2) for (let i = 0; i < 140; i += 2) { const k = (j * 140 + i) * 4; if (d[k] + d[k + 1] + d[k + 2] > 470) pts.push([i / 140, j / 131]); }
    A = pts.length ? pts : A;
  };
  // Shape B: the 5x5 wall grid, as points along the cell borders.
  const B: [number, number][] = [];
  for (let n = 0; n < N; n++) { const line = n % 12, u = Math.random(); B.push(line < 6 ? [line / 5, u] : [u, (line - 6) / 5]); }
  // Shape C: "800,185" as filled pixels.
  const C: [number, number][] = [];
  { const c = document.createElement("canvas"); c.width = 420; c.height = 110; const x = c.getContext("2d")!;
    x.font = "700 100px Manrope, sans-serif"; x.fillStyle = "#000"; x.textBaseline = "top"; x.fillText(num.textContent?.trim() || "800,185", 0, 0);
    const d = x.getImageData(0, 0, 420, 110).data;
    for (let j = 0; j < 110; j += 2) for (let i = 0; i < 420; i += 2) if (d[(j * 420 + i) * 4 + 3] > 128) C.push([i / 420, j / 110]); }

  const c = document.createElement("canvas");
  c.className = "fx-canvas fx-particles"; c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  const ctx = c.getContext("2d")!;
  const seeds = Array.from({ length: N }, (_, i) => ({ a: Math.random(), b: Math.random(), c: Math.random(), i }));
  let W = 0, H = 0, raf = 0;
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener("resize", size);
  const at = (shape: [number, number][], r: DOMRect, i: number): [number, number] => {
    const p = shape.length ? shape[i % shape.length] : [0.5, 0.5];
    return [r.left + p[0] * r.width, r.top + p[1] * r.height];
  };
  // How far the page is between two anchors: 0 when the first is mid-screen, 1 when the second is.
  const between = (a: DOMRect, b: DOMRect) => {
    const ya = a.top + a.height / 2 - H / 2, yb = b.top + b.height / 2 - H / 2;
    return ya >= 0 ? -1 : clamp01(-ya / (yb - ya));
  };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    ctx.clearRect(0, 0, W, H);
    const rs = spot.getBoundingClientRect(), rw = wall.getBoundingClientRect(), rn = num.getBoundingClientRect();
    let from = A, to = B, r0 = rs, r1 = rw, t = between(rs, rw);
    if (t >= 1) { from = B; to = C; r0 = rw; r1 = rn; t = between(rw, rn); if (t >= 1) return; }
    if (t <= 0) return;
    const e = ease(t), vis = Math.pow(Math.sin(Math.PI * t), 0.6), time = now / 1000;
    for (const s of seeds) {
      const [x0, y0] = at(from, r0, s.i), [x1, y1] = at(to, r1, s.i);
      const lift = Math.sin(Math.PI * e);
      const nx = Math.sin(time * 1.3 + s.a * 9) * 80 * lift + (s.b - 0.5) * 260 * lift;
      const ny = Math.cos(time * 1.1 + s.c * 9) * 60 * lift;
      const x = x0 + (x1 - x0) * e + nx, y = y0 + (y1 - y0) * e + ny;
      ctx.fillStyle = RED(vis * (0.45 + s.c * 0.5));
      ctx.fillRect(x, y, 2.2, 2.2);
    }
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); c.remove(); };
}

/* ---------------- 3 chat ---------------- */
const LINES = [
  "hva er det for en telefon?", "gud å stilig", "rått!", "den nye S25 ser rå ut", "hvor mye koster den?", "kameraet er helt sinnssykt",
  "trenger faktisk en ny tlf", "that mouse looks clean", "is it wireless?", "wireless finally", "yoooo", "deilig", "hei", "lafter rått",
];
const CMDS = ["!samsung", "!glorious", "!komplett", "!saily", "!shure"];
export function fxChat(root: HTMLElement): () => void {
  const tour = root.querySelector<HTMLElement>(".tour");
  if (!tour) return () => {};
  type Item = { x: number; row: number; text: string; cmd: boolean; w: number };
  type Fly = { x: number; y: number; tx: number; ty: number; t: number; text: string };
  let rows = 0, items: Item[] = [], flies: Fly[] = [], next = 0;
  const targets = () => [...tour.querySelectorAll<HTMLElement>(".panel")].map((p) => p.getBoundingClientRect());
  return hostCanvas(tour, "fx-chat", (ctx, W, H, t) => {
    const rowH = 92, host = ctx.canvas.getBoundingClientRect();
    const dark = document.documentElement.classList.contains("dark");
    ctx.textBaseline = "middle";
    for (const it of items) {
      const dir = it.row % 2 ? 1 : -1, speed = 38 + (it.row % 3) * 14;
      it.x += (dir * speed) / 60;
      if (dir < 0 && it.x + it.w < -40) it.x = W + 40 + Math.random() * 200;
      if (dir > 0 && it.x > W + 40) it.x = -it.w - 40 - Math.random() * 200;
      const y = it.row * rowH + rowH / 2;
      ctx.font = it.cmd ? "700 64px Manrope, sans-serif" : "500 64px Manrope, sans-serif";
      ctx.fillStyle = it.cmd ? RED(0.55) : dark ? "rgba(255,255,255,.06)" : "rgba(15,16,18,.05)";
      ctx.fillText(it.text, it.x, y);
      // A command reaching the middle is caught and flies into the nearest panel.
      if (it.cmd && Math.abs(it.x + it.w / 2 - W / 2) < 3 && t > next) {
        const ps = targets().filter((r) => r.bottom > host.top && r.top < host.bottom);
        const r = ps.sort((a, b) => Math.abs(a.top - (host.top + y)) - Math.abs(b.top - (host.top + y)))[0];
        if (r) { flies.push({ x: it.x + it.w / 2, y, tx: r.left - host.left + r.width * 0.78, ty: r.top - host.top + 60, t: 0, text: it.text }); next = t + 1.2; }
      }
    }
    flies = flies.filter((f) => f.t < 1);
    for (const f of flies) {
      f.t += 0.012; const e = ease(f.t);
      const x = f.x + (f.tx - f.x) * e, y = f.y + (f.ty - f.y) * e - Math.sin(Math.PI * e) * 120;
      ctx.font = "700 18px Manrope, sans-serif";
      const w = ctx.measureText(f.text).width + 24;
      ctx.globalAlpha = f.t > 0.85 ? (1 - f.t) / 0.15 : 1;
      ctx.fillStyle = RED(1); ctx.beginPath(); ctx.roundRect(x - w / 2, y - 18, w, 36, 18); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(f.text, x - w / 2 + 12, y + 1);
      ctx.globalAlpha = 1;
    }
  }, (W, H) => {
    rows = Math.ceil(H / 92);
    const m = document.createElement("canvas").getContext("2d")!;
    items = [];
    for (let r = 0; r < rows; r++) {
      let x = Math.random() * -400;
      for (let k = 0; k < 6; k++) {
        const cmd = (r * 6 + k) % 7 === 3, text = cmd ? CMDS[(r + k) % CMDS.length] : LINES[(r * 5 + k) % LINES.length];
        m.font = `${cmd ? 700 : 500} 64px Manrope, sans-serif`;
        const w = m.measureText(text).width;
        items.push({ x, row: r, text, cmd, w });
        x += w + 120;
      }
    }
  });
}
