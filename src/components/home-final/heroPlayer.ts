/**
 * Hero player: three overlay films on real streams, drawn into a canvas,
 * dimmed and slightly desaturated, with the overlay area spotlit and framed by
 * corner brackets. The films play one after another (each one hands over to
 * the next when it ends) and the page can jump to any of them with go().
 * Plays only when motion is allowed; otherwise the first poster frame is drawn
 * once and the page stays static.
 *
 * Returns { draw, destroy, go } so the page can redraw on theme change, switch
 * film and clean up.
 */
// 1280x720 AVIF of the first frame of the first film (19 KB). It is the mobile
// LCP, so its weight is the LCP load time on a slow connection. A browser
// without AVIF (Safari before 16.4) skips the typed preload, and the canvas
// falls back to the WebP.
export const HERO_POSTER = "/home/hero-torst-1280.avif";
export const HERO_POSTER_WEBP = "/home/hero-torst-1280.webp";

type Box = { x: number; y: number; w: number; h: number };
/** One film. `ov` is where the product settles, in the 1920x1080 frame, and
 *  `spot` the seconds in which the spotlight frame is shown around it (outside
 *  that window the product is flying in or out, larger than the frame). */
export type HeroClip = { src: string; ov: Box; spot: [number, number] };

// Boxes measured from the alpha channel of each overlay render.
export const HERO_CLIPS: HeroClip[] = [
  { src: "/home/hero-torst.mp4", ov: { x: 1350, y: 520, w: 300, h: 480 }, spot: [4.5, 13.5] },
  { src: "/home/hero-battery.mp4", ov: { x: 1400, y: 500, w: 360, h: 520 }, spot: [4.6, 13.8] },
  { src: "/home/hero-aorus.mp4", ov: { x: 1288, y: 686, w: 592, h: 304 }, spot: [5.0, 13.2] },
];

type G = { W: number; H: number; dx: number; dy: number; dw: number; dh: number; ox: number; oy: number; ow: number; oh: number };

export function startHeroPlayer(
  canvas: HTMLCanvasElement,
  frame: HTMLElement,
  video: HTMLVideoElement,
  motion: boolean,
  /** Gets the playback share (0-1) of the current film as --p, for a progress line. */
  meter: HTMLElement | null,
  onClip: (i: number) => void,
) {
  const ctx = canvas.getContext("2d");
  const off = document.createElement("canvas");
  const octx = off.getContext("2d");
  if (!ctx || !octx) return { draw: () => {}, destroy: () => {}, go: () => {} };

  const poster = new Image();
  poster.onerror = () => { poster.onerror = null; poster.src = HERO_POSTER_WEBP; };
  poster.src = HERO_POSTER;
  const SRC_W = 1920, SRC_H = 1080;
  let cur = 0;
  // True from a switch until the next film has a frame: the canvas keeps the
  // last frame of the old film (faded) instead of flashing the poster.
  let swapping = false;
  let started = false;
  let g: G | null = null;
  let alive = true;

  const source = (): CanvasImageSource | null => {
    if (motion && !swapping && video.readyState >= 2) return video;
    if (cur === 0 && !swapping && poster.complete && poster.naturalWidth) return poster;
    return null;
  };

  const spotOn = () => {
    const [a, b] = HERO_CLIPS[cur].spot;
    const t = motion && video.readyState >= 2 ? video.currentTime : 0;
    frame.classList.toggle("off", swapping || t < a || t > b);
    if (meter && motion && video.duration) meter.style.setProperty("--p", String(Math.min(1, video.currentTime / video.duration)));
  };

  const draw = () => {
    const src = source();
    if (!src || !g) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(src, g.dx, g.dy, g.dw, g.dh);
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = "rgba(128,128,128,.4)";
    ctx.fillRect(0, 0, g.W, g.H);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(6,6,8,.42)";
    ctx.fillRect(0, 0, g.W, g.H);
    octx.globalCompositeOperation = "source-over";
    octx.clearRect(0, 0, g.W, g.H);
    octx.drawImage(src, g.dx, g.dy, g.dw, g.dh);
    octx.globalCompositeOperation = "destination-in";
    const cx = g.ox + g.ow * 0.5, cy = g.oy + g.oh * 0.5, rx = g.ow * 0.62, ry = g.oh * 0.56;
    octx.save();
    octx.translate(cx, cy);
    octx.scale(1, ry / rx);
    const grd = octx.createRadialGradient(0, 0, rx * 0.62, 0, 0, rx);
    grd.addColorStop(0, "rgba(0,0,0,1)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    octx.fillStyle = grd;
    octx.fillRect(-rx, -rx, rx * 2, rx * 2);
    octx.restore();
    ctx.drawImage(off, 0, 0);
    spotOn();
  };

  // The products sit in the lower right of every film, so the frame is
  // anchored there: the overlay stays in view and the left edge (webcam,
  // minimap) is what gets cropped on a wide or narrow window.
  const layout = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    off.width = canvas.width;
    off.height = canvas.height;
    const W = canvas.width, H = canvas.height, phone = r.width < 600;
    let dw = W * (phone ? 1.75 : 1.12), dh = (dw * SRC_H) / SRC_W;
    if (dh < H) { dh = H * 1.04; dw = (dh * SRC_W) / SRC_H; }
    const k = dw / SRC_W, ov = HERO_CLIPS[cur].ov;
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    const dx = clamp(W * (phone ? 0.5 : 0.66) - (ov.x + ov.w / 2) * k, W - dw, 0);
    const dy = clamp(H * 0.96 - (ov.y + ov.h) * k, H - dh, 0);
    g = { W, H, dx, dy, dw, dh, ox: dx + ov.x * k, oy: dy + ov.y * k, ow: ov.w * k, oh: ov.h * k };
    const pad = 10 * dpr;
    frame.style.left = (g.ox - pad) / dpr + "px";
    frame.style.top = (g.oy - pad) / dpr + "px";
    frame.style.width = (g.ow + pad * 2) / dpr + "px";
    frame.style.height = Math.min(g.oh + pad * 2, H - g.oy + pad - 8 * dpr) / dpr + "px";
    if (!(window as Window & { __BA_PRERENDER__?: boolean }).__BA_PRERENDER__) frame.classList.add("placed");
    draw();
  };

  poster.onload = () => { if (alive && g) draw(); };
  // The canvas follows its box (the chat beside it sets the row height), not
  // just the window, so a late font or layout change never leaves a stale size.
  const ro = new ResizeObserver(() => layout());
  ro.observe(canvas);
  layout();

  let running = false;
  const v = video as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number };
  const loop = () => {
    if (!alive) return;
    draw();
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(loop);
    else requestAnimationFrame(loop);
  };
  const onPlaying = () => {
    if (swapping) { swapping = false; canvas.classList.remove("swap"); layout(); }
    if (!running) { running = true; loop(); }
  };

  const go = (i: number) => {
    if (!alive || !motion) return;
    started = true;
    const n = HERO_CLIPS.length, next = ((i % n) + n) % n;
    if (next === cur && !video.ended) return;
    cur = next;
    swapping = true;
    canvas.classList.add("swap");
    frame.classList.add("off");
    meter?.style.setProperty("--p", "0");
    onClip(cur);
    video.src = HERO_CLIPS[cur].src;
    video.play().catch(() => {});
  };
  const onEnded = () => go(cur + 1);

  // The first film starts only once the page has loaded, so it never shares
  // the connection with the poster, which is the mobile LCP element. On a slow
  // device hydration lands after load, and the film starts at once.
  const begin = () => {
    if (!alive || started) return;
    started = true;
    video.src = HERO_CLIPS[0].src;
    video.preload = "auto";
    video.muted = true;
    // Wait until the browser expects to play the film through without
    // stalling: started at once it fought the page's own start-up for the
    // connection and the decoder, and the first film stuttered. A slow
    // connection still gets it after 4 s.
    let played = false;
    const play = () => { if (played || !alive) return; played = true; video.play().catch(() => {}); };
    if (video.readyState >= 4) play();
    else { video.addEventListener("canplaythrough", play, { once: true }); window.setTimeout(play, 4000); }
  };
  if (motion) {
    video.addEventListener("playing", onPlaying);
    video.addEventListener("ended", onEnded);
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
  }

  return {
    draw,
    go,
    destroy: () => {
      alive = false;
      ro.disconnect();
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("ended", onEnded);
      window.removeEventListener("load", begin);
      poster.onload = null;
    },
  };
}
