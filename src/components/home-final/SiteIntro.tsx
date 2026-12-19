import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./intro.css";

/** First-visit intro on the homepage: the 3D Beta logo with streamers in its
    petals builds, lies flat, fills with the site and its left petal opens over
    the whole screen.

    Whether it runs is decided before first paint by the inline script in
    index.html: it puts html.ba-intro (a plain cover in the page colour) on the
    first visit to "/", never under reduced motion, a #hash link or the
    prerender. "/?intro=1" forces it. This component takes over from that cover,
    so the page never flashes before the intro. Any scroll, tap or key skips it. */

const T = 2000;
const LAYERS = 24;
// Left petal centre as a fraction of hole.svg's box (viewBox 267 x 330).
const AX = 0.131, AY = 0.379, RATIO = 330 / 267;

export const SiteIntro: React.FC = () => {
  const [state, setState] = useState<null | { dark: boolean }>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const h = document.documentElement;
    if (h.classList.contains("ba-intro")) setState({ dark: h.classList.contains("ba-intro-dark") });
  }, []);

  useEffect(() => {
    const root = rootRef.current, bg = bgRef.current;
    if (!state || !root || !bg) return;
    const h = document.documentElement;
    h.classList.remove("ba-intro", "ba-intro-dark");
    try { localStorage.setItem("beta-intro", "1"); } catch { /* private mode */ }

    const vw = window.innerWidth, vh = window.innerHeight;
    const w = Math.max(150, Math.min(300, Math.min(vw, vh) * 0.3));
    root.style.setProperty("--s", String(w / 772));

    // The hole: the logo's own shape, first exactly under the flat logo, then
    // grown around the left petal until that petal covers the screen.
    const H0 = w * RATIO, x0 = vw / 2 - w / 2, y0 = vh / 2 - H0 / 2;
    const ax = x0 + AX * w, ay = y0 + AY * H0;
    const W1 = 1.6 * Math.max(ax / AX, (vw - ax) / (0.29 - AX), ay / (AY * RATIO), (vh - ay) / ((0.76 - AY) * RATIO));
    const frame = (W: number, x: number, y: number) => {
      const size = `${W}px ${W * RATIO}px, 100% 100%`, pos = `${x}px ${y}px, 0px 0px`;
      return { maskSize: size, maskPosition: pos, webkitMaskSize: size, webkitMaskPosition: pos };
    };

    let done = false, anim: Animation | undefined;
    const end = () => {
      if (done) return;
      done = true;
      root.classList.add("is-out");
      window.setTimeout(() => setState(null), 260);
    };
    const skip = () => { anim?.cancel(); end(); };
    const evs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    evs.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));

    // Start once the four pictures are decoded (or after 700 ms regardless).
    const srcs = ["mark.png", "k_a1.webp", "k_a2.webp", "g_s1.webp"].map((f) => `/home/intro/${f}`);
    const ready = Promise.all(srcs.map((s) => { const i = new Image(); i.src = s; return i.decode().catch(() => {}); }));
    Promise.race([ready, new Promise((r) => setTimeout(r, 700))]).then(() => {
      if (done) return;
      root.classList.add("is-run");
      anim = bg.animate([
        { offset: 0, ...frame(0, ax, ay) },
        { offset: 0.5599, ...frame(0, ax, ay) },
        { offset: 0.56, ...frame(w, x0, y0) },
        { offset: 0.62, ...frame(w, x0, y0), easing: "cubic-bezier(.75,0,.2,1)" },
        { offset: 0.96, ...frame(W1, ax - AX * W1, ay - AY * W1 * RATIO) },
        { offset: 1, ...frame(W1, ax - AX * W1, ay - AY * W1 * RATIO) },
      ] as Keyframe[], { duration: T, fill: "forwards" });
      // End on the animation itself, not a clock: a throttled tab stays in step.
      anim.finished.then(end, () => {});
    });

    return () => {
      evs.forEach((e) => window.removeEventListener(e, skip));
      anim?.cancel();
    };
  }, [state]);

  if (!state) return null;
  return (
    <div className={`sintro${state.dark ? " sintro--dark" : ""}`} ref={rootRef} aria-hidden>
      <div className="sintro__bg" ref={bgRef} />
      <div className="sintro__stage">
        <div className="sintro__lg">
          {Array.from({ length: LAYERS }, (_, i) => (
            <i key={i} className="sintro__x" style={{ "--i": i, filter: `brightness(${(0.62 + (0.38 * i) / LAYERS).toFixed(2)})` } as React.CSSProperties} />
          ))}
          <i className="sintro__x sintro__x--top" style={{ "--i": LAYERS } as React.CSSProperties} />
          <i className="sintro__ph sintro__ph--0" />
          <i className="sintro__ph sintro__ph--1" />
          <i className="sintro__ph sintro__ph--2" />
        </div>
      </div>
    </div>
  );
};
