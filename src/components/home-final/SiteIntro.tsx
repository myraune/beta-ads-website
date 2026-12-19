import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./intro.css";

/** First-visit intro on the homepage: the 3D Beta logo builds, lies flat and
    punches through to the site: it grows, its left petal opening over the
    whole screen. A red copy of the logo grows with the hole and fades only
    once it is large, so the site is never seen in small fragments.

    Whether it runs is decided before first paint by the inline script in
    index.html: it puts html.ba-intro (a plain cover in the page colour) on the
    first visit to "/", never under reduced motion, a #hash link or the
    prerender. "/?intro=1" forces it. This component takes over from that cover,
    so the page never flashes before the intro. Any scroll, tap or key skips it. */

const T = 1500;
const LAYERS = 24;
// Left petal centre as a fraction of hole.svg's box (viewBox 267 x 330).
const AX = 0.131, AY = 0.379, RATIO = 330 / 267;

export const SiteIntro: React.FC = () => {
  const [state, setState] = useState<null | { dark: boolean }>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const h = document.documentElement;
    if (h.classList.contains("ba-intro")) setState({ dark: h.classList.contains("ba-intro-dark") });
  }, []);

  useEffect(() => {
    const root = rootRef.current, bg = bgRef.current, fill = fillRef.current;
    if (!state || !root || !bg || !fill) return;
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
    const red = (W: number, x: number, y: number) => ({ backgroundSize: `${W}px ${W * RATIO}px`, backgroundPosition: `${x}px ${y}px` });
    const big = [W1, ax - AX * W1, ay - AY * W1 * RATIO] as const;

    let done = false, anim: Animation | undefined, anim2: Animation | undefined, anim3: Animation | undefined;
    const end = () => {
      if (done) return;
      done = true;
      root.classList.add("is-out");
      window.setTimeout(() => setState(null), 260);
    };
    const skip = () => { anim?.cancel(); anim2?.cancel(); anim3?.cancel(); end(); };
    const evs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    evs.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));

    // Start once the logo is decoded (or after 700 ms regardless).
    const img = new Image(); img.src = "/home/intro/mark.png";
    const ready = img.decode().catch(() => {});
    Promise.race([ready, new Promise((r) => setTimeout(r, 700))]).then(() => {
      if (done) return;
      root.classList.add("is-run");
      // At .5 the flat 3D logo hands over to the hole + its red fill (same
      // shape, same place). It gives a little (anticipation), then one fast
      // ease-in punch. The red clears while the shape is still small, so the
      // site never shows in small fragments and the screen never washes pink.
      const ZOOM = "cubic-bezier(.75,0,.9,.4)";
      const sm = 0.9 * w, xs = vw / 2 - sm / 2, ys = vh / 2 - (sm * RATIO) / 2;
      const steps: [number, number, number, number][] = [
        [0, 0, ax, ay], [0.4999, 0, ax, ay], [0.5, w, x0, y0], [0.56, sm, xs, ys], [0.92, ...big], [1, ...big],
      ];
      const ease = (o: number) => (o === 0.5 ? "cubic-bezier(.4,0,.6,1)" : o === 0.56 ? ZOOM : "linear");
      anim = bg.animate(steps.map(([o, W, x, y]) => ({ offset: o, easing: ease(o), ...frame(W, x, y) })) as Keyframe[], { duration: T, fill: "forwards" });
      anim2 = fill.animate(steps.map(([o, W, x, y]) => ({ offset: o, easing: ease(o), ...red(W, x, y) })) as Keyframe[], { duration: T, fill: "forwards" });
      anim3 = fill.animate([
        { offset: 0, opacity: 0 }, { offset: 0.4999, opacity: 0 }, { offset: 0.5, opacity: 1 },
        { offset: 0.66, opacity: 1 }, { offset: 0.74, opacity: 0 }, { offset: 1, opacity: 0 },
      ], { duration: T, fill: "forwards" });
      // End on the animation itself, not a clock: a throttled tab stays in step.
      anim.finished.then(end, () => {});
    });

    return () => {
      evs.forEach((e) => window.removeEventListener(e, skip));
      anim?.cancel();
      anim2?.cancel();
      anim3?.cancel();
    };
  }, [state]);

  if (!state) return null;
  return (
    <div className={`sintro${state.dark ? " sintro--dark" : ""}`} ref={rootRef} aria-hidden>
      <div className="sintro__bg" ref={bgRef} />
      <div className="sintro__fill" ref={fillRef} />
      <div className="sintro__stage">
        <div className="sintro__lg">
          {Array.from({ length: LAYERS }, (_, i) => (
            <i key={i} className="sintro__x" style={{ "--i": i, filter: `brightness(${(0.62 + (0.38 * i) / LAYERS).toFixed(2)})` } as React.CSSProperties} />
          ))}
          <i className="sintro__x sintro__x--top" style={{ "--i": LAYERS } as React.CSSProperties} />
        </div>
      </div>
    </div>
  );
};
