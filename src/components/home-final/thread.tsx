import React from "react";
import type { MotionLevel } from "./homeStory";

/* One thread through the page (after the open queries on enlacelabs.ai): 25
   small stream markers sit in the backgrounds of the sections. Each one is
   "checking" until it scrolls past the middle of the screen, then it flips to
   verified, and the counter in the corner goes from 25 streams checking to
   all 25 verified. Under full motion the markers drift at their own depth.

   The prerender gets every marker verified and no counter (the counter is
   only shown from script). Reduced motion: they flip, nothing drifts. */

/** left %, top %, depth (drift speed). */
type Spot = [number, number, number];

export const ThreadMarks: React.FC<{ spots: Spot[] }> = ({ spots }) => (
  <div className="thread" aria-hidden="true">
    {spots.map(([x, y, d], i) => (
      <span className={`tm ok${x > 3 && x < 97 ? " tm--mid" : ""}`} key={i} style={{ left: x < 3 ? "max(20px, calc(var(--gut) - 48px))" : x > 97 ? "min(calc(100% - 20px), calc(100% - var(--gut) + 48px))" : `${x}%`, top: `max(${y}%, 300px)` }} data-d={d}>
        <svg viewBox="0 0 12 12"><path className="tm__q" d="M4.4 4.4a1.7 1.7 0 1 1 2.5 1.5c-.6.3-.9.7-.9 1.3M6 8.9v.1" /><path className="tm__v" d="m3.2 6.2 1.9 1.9 3.8-4.1" /></svg>
      </span>
    ))}
  </div>
);

export function startThread(root: HTMLElement, level: MotionLevel): () => void {
  if (level === "none") return () => {};
  const marks = [...root.querySelectorAll<HTMLElement>(".tm")];
  const counter = root.querySelector<HTMLElement>(".tcount");
  const num = counter?.querySelector<HTMLElement>("b");
  const label = counter?.querySelector<HTMLElement>("span");
  const hero = root.querySelector<HTMLElement>(".hero");
  const foot = root.querySelector<HTMLElement>("footer");
  const drift = level === "full";
  marks.forEach((m) => m.classList.remove("ok"));
  root.classList.add("thread-on");

  let raf = 0, last = -1;
  const frame = () => {
    raf = 0;
    const vh = window.innerHeight;
    let open = 0;
    marks.forEach((m) => {
      const top = m.parentElement!.getBoundingClientRect().top + m.offsetTop;
      const ok = top < vh * 0.55;
      m.classList.toggle("ok", ok);
      if (!ok) open++;
      if (drift) m.style.transform = `translate3d(0,${Math.max(-36, Math.min(36, (top - vh / 2) * -Number(m.dataset.d) * 0.4)).toFixed(1)}px,0)`;
    });
    if (num && label && open !== last) {
      last = open;
      num.textContent = open ? String(open) : String(marks.length);
      label.textContent = open ? (open === 1 ? "stream checking" : "streams checking") : "streams verified";
      counter?.classList.toggle("done", !open);
    }
    const past = hero ? hero.getBoundingClientRect().bottom < vh * 0.5 : true;
    const before = foot ? foot.getBoundingClientRect().top > vh * 0.9 : true;
    counter?.classList.toggle("is-on", past && before);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(frame); };
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  frame();
  return () => {
    window.removeEventListener("scroll", on);
    window.removeEventListener("resize", on);
    if (raf) cancelAnimationFrame(raf);
    root.classList.remove("thread-on");
    marks.forEach((m) => { m.classList.add("ok"); m.style.transform = ""; });
    counter?.classList.remove("is-on", "done");
  };
}
