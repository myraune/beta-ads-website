import map from "./xmasSprites.json";

/* The Christmas easter egg: click Beta on the homepage and a pixel Andreas walks
   in along the bottom of the window, lays the snow, plants the tree, lights the
   string under the nav and turns "YOUR AD HERE" into "MERRY CHRISTMAS".
   Same story as the Christmas film, redrawn here in a canvas so it fits any
   width (a transparent video does not play in Safari). It never takes clicks:
   the page stays usable underneath. Loaded on the first click only.
   Sprites and the json map come from ~/dev/beta-jul-2026/pix/export_web.py. */

type Rect = number[];
const S = map.s as Record<string, Rect>;
const FRAMES = map.frames as Record<string, number>;
const CHEST = map.chest as Record<string, number[][]>;
const FARM = map.farm as Record<string, number[]>;
const HI = map.hi as Record<string, Rect>;
const BULBS = map.bulbs as unknown as [number, number, string][];

const cl = (v: number) => Math.max(0, Math.min(1, v));
const ez = (v: number) => cl(v) ** 2 * (3 - 2 * cl(v));
const OUTLINE = "#241a22";
const STRING = ["#ffc46a", "#f75873", "#ffffff", "#e23a3c"];
const T = 12; // tile size
const START = 0.7; // he steps in
const SPEED = 82, BACK_SPEED = 97; // pixels per second
const SIGN_H = 60, SIGN_X = 86;
const END = 17.6, LEAVE = 0.7; // story clock at the end, seconds to sink away

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = fail;
    i.src = src;
  });

/** Starts the show. Returns a stop function; `done` runs once when it is over. */
export function startXmasShow(done: () => void): () => void {
  const c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;left:0;top:0;width:100vw;pointer-events:none;z-index:39";
  const g = c.getContext("2d");
  let raf = 0, over = false, leaveAt = 0;
  const finish = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", size);
    window.removeEventListener("keydown", onKey);
    c.remove();
    done();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") leaveAt ||= t; };

  let k = 1, kLights = 1, W = 0, H = 0, G = 0, top = 0, t = 0; // k = device pixels per art pixel
  let TX = 0, X1 = 0, farm = true;
  function size() {
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const css = Math.max(2, Math.min(5, Math.floor(vw / 440)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr); c.style.height = `${vh}px`;
    k = css * dpr;
    kLights = Math.min(css, 3) * dpr; // the string stays clear of the headline on big screens
    W = Math.ceil(c.width / k); H = c.height / k; G = Math.round(H - 2 * T + 3);
    const nav = document.querySelector(".bf .nav")?.getBoundingClientRect();
    top = Math.max(0, (nav ? nav.bottom * dpr : 0) / kLights);
    farm = W >= 250; // a phone has room for him, the sign and the tree
    TX = farm ? W - (W < 384 ? 107 : 109) : W - 28;
    X1 = TX - 25;
  }

  // Story clock: real seconds, with the two walks stretched to the window width.
  const walkIn = () => Math.max(1.6, (X1 + 16) / SPEED);
  const walkBack = () => Math.max(0.8, (X1 - 16 - 14) / BACK_SPEED);
  const clock = (s: number) => {
    const a = START + walkIn();
    if (s < a) return (s / a) * 4.2;
    const u = 4.9 + s - a;
    if (u < 8.1) return u;
    const b = walkBack();
    return u - 8.1 < b ? 8.1 + ((u - 8.1) / b) * 1.25 : 9.35 + (u - 8.1 - b);
  };
  const heroX = (s: number, u: number) => {
    if (u < 4.2) return s < START ? -16 : -16 + (X1 + 16) * cl((s - START) / walkIn());
    if (u < 6.2) return X1;
    if (u < 8.1) return X1 - 16 * cl((u - 6.2) / 0.25);
    return X1 - 16 - (X1 - 30) * cl((u - 8.1) / 1.25);
  };

  let sheet: HTMLImageElement, marks: HTMLImageElement;
  const px = (v: number) => Math.round(v) * k;
  const put = (n: string, x: number, y: number, w?: number, cropH?: number) => {
    const [sx, sy, sw, sh] = S[n], h = cropH == null ? sh : Math.max(0, Math.min(sh, cropH));
    if (h > 0) g!.drawImage(sheet, sx, sy, sw, h, px(x), px(y), (w ?? sw) * k, h * k);
  };
  const box = (x: number, y: number, w: number, h: number, col: string) => { g!.fillStyle = col; g!.fillRect(px(x), px(y), w * k, h * k); };
  const mark = (n: string, cx: number, cy: number, w: number, sx = 1) => {
    const [x, y, sw, sh] = HI[n], h = (w * sh) / sw;
    g!.imageSmoothingEnabled = true;
    g!.drawImage(marks, x, y, sw, sh, (cx - (w * sx) / 2) * k, (cy - h / 2) * k, w * sx * k, h * k);
    g!.imageSmoothingEnabled = false;
  };
  const glows: Record<string, HTMLCanvasElement> = {};
  const glow = (x: number, y: number, col: string, a: number, r = 9) => {
    const s = (glows[col] ||= (() => {
      const q = document.createElement("canvas"); q.width = q.height = 64;
      const e = q.getContext("2d")!, m = e.createRadialGradient(32, 32, 0, 32, 32, 32);
      m.addColorStop(0, col + "b0"); m.addColorStop(0.4, col + "40"); m.addColorStop(1, col + "00");
      e.fillStyle = m; e.fillRect(0, 0, 64, 64);
      return q;
    })());
    g!.globalAlpha = cl(a);
    g!.drawImage(s, (x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k);
    g!.globalAlpha = 1;
  };
  const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const puff = (x: number, y: number, a: number, n: number, cols: string[], seed: number, sp = 34) => {
    if (a < 0 || a > 0.55) return;
    for (let i = 0; i < n; i++) {
      const an = -3 + rnd(seed + i) * 2.85, v = (0.4 + 0.6 * rnd(seed + i + 50)) * sp, s = rnd(seed + i + 90) > 0.5 ? 2 : 1;
      box(x + Math.cos(an) * v * a * 1.6, y + Math.sin(an) * v * a * 1.6 + 90 * a * a, s, s, cols[i % cols.length]);
    }
  };

  function lights(s: number, u: number, kScene: number) {
    const W = Math.ceil(c.width / k), n = Math.max(2, Math.round(W / 76)), span = W / n;
    const wire = (x: number) => {
      const i = Math.min(n - 1, Math.floor(x / span)), f = x / span - i, a = s - 0.1 - i * 0.07;
      const drop = a < 0 ? 0 : 1 - Math.exp(-5.5 * a) * Math.cos(11 * a);
      return top - 1 + (1 - 4 * (f - 0.5) ** 2) * (13 * drop + 0.6 * Math.sin(s * 1.3 + i * 1.7));
    };
    for (let x = 0; x < W; x++) box(x, wire(x), 1, 2, "#16281f");
    const treeX = (TX * kScene) / k, dead = 2; // one bulb stays dark until the sign says merry christmas
    for (let i = 0; i < n * 6; i++) {
      const x = Math.round((span * (i + 0.5)) / 6), y = Math.round(wire(x)) + 2, col = STRING[i % 4];
      const a = u - (i === dead ? 12.35 : 7.5 + (Math.abs(x - treeX) / W) * 1.5), on = a >= 0 && !(a > 0.1 && a < 0.16);
      if (on) glow(x, y + 6, col, 0.75 + 0.25 * Math.sin(s * 2.6 + (i % 4) * 1.57) + Math.exp(-6 * a), 11 + 8 * Math.exp(-5 * a));
      box(x - 3, y + 3, 7, 6, OUTLINE); box(x - 2, y + 3, 5, 8, OUTLINE); box(x - 1, y + 10, 3, 2, OUTLINE);
      box(x - 1, y, 3, 3, "#1f4a35");
      g!.globalAlpha = on ? 1 : 0.32;
      box(x - 2, y + 4, 5, 4, col); box(x - 1, y + 3, 3, 7, col); box(x, y + 10, 1, 1, col);
      g!.globalAlpha = 1;
      if (on) box(x - 1, y + 5, 2, 3, "#ffffff");
      if (i === dead) puff(x, y + 7, a, 12, ["#ffffff", col], 91, 40);
    }
  }

  function draw() {
    const s = t, u = clock(s), hx = heroX(s, u), lit = u >= 7.5;
    g!.setTransform(1, 0, 0, 1, 0, 0);
    g!.clearRect(0, 0, c.width, c.height);
    g!.imageSmoothingEnabled = false;
    // Leaving: the ground sinks, the lights go back up.
    const out = leaveAt ? ez((s - leaveAt) / LEAVE) : 0;
    g!.setTransform(1, 0, 0, 1, 0, Math.round(-out * (top + 34) * kLights));
    const kScene = k;
    k = kLights;
    lights(s, u, kScene);
    k = kScene;
    g!.setTransform(1, 0, 0, 1, 0, Math.round(out * 120 * k));

    if (farm) {
      ([["barn", 0.45, 0.55], ["house", 0.7, 0.5], ["stabbur", 0.95, 0.45]] as [string, number, number][]).forEach(([n, a, d]) => {
        const e = ez((s - a) / d);
        if (e <= 0) return;
        const dy = Math.round(70 * (1 - e));
        put(n + (lit ? 1 : 0), W + FARM[n][0], G + FARM[n][1] + dy, undefined, -FARM[n][1] - dy + 1);
      });
      if (lit) {
        for (const x of [292, 304, 325, 337]) for (const y of [-28, -12]) glow(W - 384 + x, G + y, "#ffb84a", 0.6, 8);
        for (let i = 0; i < 7; i++) {
          const p = (s * 0.32 + i / 7) % 1;
          g!.globalAlpha = 0.6 * (1 - p) * cl(u - 7.5);
          box(W - 70 + 3 * Math.sin(p * 5 + i) + p * 9, G - 60 - p * 34, 2 + Math.round(p * 3), 2 + Math.round(p * 3), "#c9d3df");
          g!.globalAlpha = 1;
        }
      }
      if (s >= 1.35) {
        const y = G + 1 - S.board[3] - Math.round(8 * (1 - cl((s - 1.35) / 0.16)));
        put("board", W - 54 - 27, y);
        mark("farm", W - 54 + 0.6, y + 11, 43.6);
      }
    }

    const steps: [number, string][] = [[5.2, "tree14"], [5.7, "tree30"], [5.95, "tree54"], [6.2, "tree80"]];
    if (u >= 5.2) {
      const [t0, n0] = steps.filter((q) => u >= q[0]).pop()!, a = cl((u - t0) / 0.22);
      const on = u < 7.3 ? 0 : Math.min(3, Math.floor(((u - 7.3) / 0.8) * 3));
      const n = u >= 7.3 ? (on ? `lit${on}` : "treeStar") : n0;
      const sq = 1 + 0.22 * Math.sin(a * Math.PI) * (1 - a * 0.4), [sx, sy, w, h] = S[n];
      const nw = Math.round(w * (2 - sq)), nh = Math.round(h * sq), ox = TX - (w >> 1), oy = G + 2 - h;
      g!.drawImage(sheet, sx, sy, w, h, px(TX - (nw >> 1)), px(G + 2 - nh), nw * k, nh * k);
      if (on === 3) BULBS.forEach(([x, y, col], i) => glow(ox + x, oy + y, "#" + col, 0.45 + 0.3 * Math.sin(s * 3.2 + i * 1.9), 6));
      if (u >= 7.3) glow(TX, oy + 4, "#ffcf4a", 0.9, 14);
      steps.forEach(([q], i) => puff(TX, G - 4, u - q, 16, ["#2a7a50", "#49a062", "#dfeaf5"], i * 40));
    }

    // Ground: a ledge at each side from the start, he lays the rest.
    const cols = Math.ceil(W / T), isl = Math.floor((farm ? W - 104 : TX - 14) / T), ledge = Math.min(4, isl - 4);
    const at = (i: number) => (i >= isl ? 0.15 + (i - isl) * 0.05 : i < ledge ? i * 0.04 : START + ((i * T + 16 - 22) / (X1 + 16)) * walkIn());
    const laid = (i: number) => i >= 0 && i < cols && s >= at(i);
    for (let i = 0; i < cols; i++) {
      const a = s - at(i);
      if (a < 0) continue;
      const pop = a < 0.05 ? -3 : a < 0.1 ? -1 : 0, v = (i * 7) % 4, e = `${i === 0 || laid(i - 1) ? 1 : 0}${i === cols - 1 || laid(i + 1) ? 1 : 0}`;
      put(`s${v}${e}`, i * T, G + pop); put(`i${v}${e}`, i * T, G + T + pop);
      puff(i * T + 6, G + 1, a, 4, ["#ffffff", "#cfe2f4"], i, 22);
    }

    if (u >= 9.6) {
      const dy = Math.round(-10 * (1 - cl((u - 9.6) / 0.18))), f = cl((u - 11.75) / 0.42), q = Math.abs(Math.cos(f * Math.PI));
      const n = f < 0.5 ? "sign1" : "sign2", [sx, sy, w, h] = S[n], y = G + 2 - h + dy, nw = Math.max(2, Math.round(w * q));
      g!.drawImage(sheet, sx + (w >> 1) - 4, sy + SIGN_H, 8, h - SIGN_H, px(SIGN_X - 4), px(y + SIGN_H), 8 * k, (h - SIGN_H) * k);
      g!.drawImage(sheet, sx, sy, w, SIGN_H + 2, px(SIGN_X - (nw >> 1)), px(y), nw * k, (SIGN_H + 2) * k);
      if (f >= 0.5) mark("logo", SIGN_X, y + 43 + 6.7, 55, q);
      puff(SIGN_X, G, u - 9.75, 14, ["#dfeaf5", "#cfe2f4", "#a86a3a"], 177);
      puff(SIGN_X, G - 50, u - 11.95, 22, ["#ffffff", "#ffd27a", "#f75873"], 278, 60);
    }

    // Hero
    if (s >= START) {
      const frame = (n: string, v: number) => { const m = FRAMES[n]; return n + (((Math.floor(v) % m) + m) % m); };
      const seq = (n: string, p: number) => n + Math.min(FRAMES[n] - 1, Math.floor(cl(p) * FRAMES[n]));
      const face = u > 8.05 && u < 9.4 ? -1 : 1;
      const blink = [5.3, 7.7, 10.3, 14.4, 15.9].some((b) => Math.abs(u - b) < 0.07);
      let n = blink ? "blink0" : "idle0", jump = 0;
      if (u < 4.2) n = frame("walk", (hx / 38.4) * 12);
      else if (u < 5.5) n = seq("plant", Math.sin(cl((u - 4.9) / 0.6) * Math.PI));
      else if (u >= 6.2 && u < 6.45) jump = 14 * Math.sin(((u - 6.2) / 0.25) * Math.PI);
      else if (u >= 6.7 && u < 7.15) { n = seq("throw", (u - 6.7) / 0.35); jump = 9 * Math.sin(cl((u - 6.75) / 0.4) * Math.PI); }
      else if (u > 8.1 && u < 9.35) n = frame("back", (-hx / 38.4) * 12);
      else if (u >= 9.45 && u < 9.85) n = seq("put", (u - 9.45) / 0.2);
      else if (u >= 10.85 && u < 11.55) n = `shake${1 + Math.round(Math.sin(((u - 10.85) / 0.7) * Math.PI * 5))}`;
      else if (u >= 11.6 && u < 11.95) n = seq("flip", (u - 11.6) / 0.2);
      else if (u >= 12.95) n = blink ? "waveblink0" : u < 13.2 ? "wave0" : frame("wave", ((u - 13.2) * 9 * 6) / (2 * Math.PI));
      else if (u > 12.1) n = "smile0";
      const x = Math.round(hx) - (face > 0 ? 48 : 51) + map.hero[0], y = Math.round(G - 81 - jump) + map.hero[1];
      put(n, x, y);
      const m = n.match(/^(.*?)(\d+)$/)!, ch = CHEST[m[1]][Number(m[2])];
      mark("mark", x + ch[0] + 0.5, y + ch[1], 5.4);
      put(n + "f", x, y);
      if (u >= 6.45 && u < 6.95) put("star", hx + 9, G - 32 - jump - (u > 6.8 ? 8 : 0));
      if (u >= 6.95 && u < 7.3) { const q = (u - 6.95) / 0.35; put("star", hx + 9 + (TX - 4 - hx - 9) * q, G - 44 - 46 * q - 12 * Math.sin(q * Math.PI)); }
      if (u >= 12.5 && u < 12.95) { const q = (u - 12.5) / 0.45; put("hat", hx - 9, G - 81 + 29 - 86 + 90 * q * q); }
    }
    if (u >= END) leaveAt ||= s;
    if (leaveAt && s - leaveAt >= LEAVE) finish();
  }

  let last = 0;
  const loop = (now: number) => {
    t += last ? Math.min((now - last) / 1000, 0.05) : 0; // a hidden tab pauses the story
    last = now;
    draw();
    if (!over) raf = requestAnimationFrame(loop);
  };
  if (!g) { over = true; done(); return () => {}; }
  Promise.all([load("/home/xmas-sprites.webp"), load("/home/xmas-marks.webp")]).then(([a, b]) => {
    if (over) return;
    sheet = a; marks = b;
    size();
    document.body.appendChild(c);
    window.addEventListener("resize", size);
    window.addEventListener("keydown", onKey);
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__xmasSeek = (v: number) => { cancelAnimationFrame(raf); t = v; leaveAt = 0; draw(); };
    raf = requestAnimationFrame(loop);
  }, finish);
  return finish;
}
