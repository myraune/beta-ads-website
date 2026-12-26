import React, { useEffect, useRef, useState } from "react";
import { HERO_POSTER } from "./heroPlayer";

/* Christmas easter egg: a santa hat on the logo mark in the nav and light snow
   over the whole homepage (a fixed layer above the page, under the nav), from 1 December to 6 January (Norwegian
   Christmas runs until Epiphany). `?snow` shows it on any date, for checking.
   The date is read after mount so the prerendered HTML never carries it. */

const isSeason = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);

export function useXmas(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // Never in the prerendered HTML: the capture would bake December in.
    if ((window as Window & { __BA_PRERENDER__?: boolean }).__BA_PRERENDER__) return;
    setOn(isSeason() || new URLSearchParams(window.location.search).has("snow"));
  }, []);
  return on;
}

/* Sits on the tall petal of the mark (top left of the logo). White brim and
   bobble so it reads against the red petal. */
export const SantaHat: React.FC = () => {
  const on = useXmas();
  if (!on) return null;
  return (
    <svg className="xhat" viewBox="0 0 24 20" aria-hidden="true">
      <path d="M3 15 C5 8 9 3 15 2.5 C18 2.3 20.5 4 21.5 7 C19.5 6 17.5 6.5 16.5 8.5 C15.8 10 16 12.5 16.8 14.5 Z" fill="#E8394A" />
      <path d="M16.5 8.5 C17.5 6.5 19.5 6 21.5 7" fill="none" stroke="#B42E3E" strokeWidth=".8" />
      <rect x="1.5" y="13.2" width="17" height="4.6" rx="2.3" fill="#fff" transform="rotate(-8 10 15.5)" />
      <circle cx="21.4" cy="8" r="2.4" fill="#fff" />
    </svg>
  );
};

type Flake = { x: number; y: number; r: number; v: number; a: number; p: number };

export const HeroSnow: React.FC = () => {
  const on = useXmas();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!on || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, flakes: Flake[] = [], raf = 0, visible = true, last = 0;

    const make = (top: boolean): Flake => ({
      x: Math.random() * w,
      y: top ? -4 : Math.random() * h,
      r: 0.8 + Math.random() * 1.8,
      v: 14 + Math.random() * 22,
      a: 0.35 + Math.random() * 0.5,
      p: Math.random() * Math.PI * 2,
    });
    const size = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (w * h) / 14000));
      // Keep the flakes that are falling (a phone's URL bar resizes the
      // viewport on scroll); only top up or trim to the new count.
      flakes = flakes.slice(0, n).concat(Array.from({ length: Math.max(0, n - flakes.length) }, () => make(false)));
    };
    const draw = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      ctx.clearRect(0, 0, w, h);
      // White flakes in dark mode; on the light page a cool blue-grey, since
      // white on off-white disappears.
      ctx.fillStyle = document.documentElement.classList.contains("dark") ? "#fff" : "#9FAEC3";
      for (const f of flakes) {
        f.y += f.v * f.r * 0.5 * dt;
        f.p += dt * 0.8;
        const x = f.x + Math.sin(f.p) * 10 * f.r;
        if (f.y > h + 4) Object.assign(f, make(true));
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const loop = (t: number) => {
      draw(t);
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const resume = () => {
      if (still || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    size();
    if (still) draw(0); else resume();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; resume(); });
    io.observe(c);
    const ro = new ResizeObserver(() => { size(); if (still) draw(0); });
    ro.observe(c);
    document.addEventListener("visibilitychange", resume);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [on]);

  return on ? <canvas className="xsnow" ref={ref} aria-hidden="true" /> : null;
};

/* Beta, the mascot, in a santa hat peeking over the top edge of the hero
   product window on the left. It sits behind the window, so the window hides
   everything below his chest; on load he rises from behind it, then waves,
   blinks and winks on a slow loop. Four light layers animated in CSS (body,
   waving arm, each glowing eye) instead of one heavy animated image.
   Click him and the pixel Christmas show plays over the page (xmasShow.ts);
   click again or press Escape to stop it. */
export const HeroPeek: React.FC = () => {
  const on = useXmas();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    let live = true;
    const imgs = Array.from(el.querySelectorAll("img"));
    const win = document.querySelector(".hp-stage .hp");
    // The hero stream frame too: he comes after the window has its picture.
    const poster = new Image();
    poster.src = HERO_POSTER;
    Promise.all([
      poster.decode().catch(() => undefined),
      ...imgs.map((i) => i.decode().catch(() => undefined)),
      ...(win ? win.getAnimations().map((a) => a.finished.catch(() => undefined)) : []),
    ]).then(() => { if (live) el.classList.add("ready"); });
    return () => { live = false; };
  }, [on]);
  const stop = useRef<(() => void) | null>(null);
  const gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; stop.current?.(); }; }, []);
  const busy = useRef(false);
  const play = async () => {
    if (stop.current) { stop.current(); return; }
    if (busy.current) return;
    busy.current = true;
    try {
      const { startXmasShow } = await import("./xmasShow");
      if (!gone.current) stop.current = startXmasShow(() => { stop.current = null; });
    } catch { /* the show is a bonus: if the chunk cannot load, nothing happens */ }
    busy.current = false;
  };
  if (!on) return null;
  const img = (n: string, c: string) => <img className={c} src={`/home/beta-santa-${n}.webp`} alt="" width={420} height={418} decoding="async" />;
  return (
    <div className="xpeek" ref={ref}>
      {img("body", "xpeek__body")}
      {img("arm", "xpeek__arm")}
      {img("eye-l", "xpeek__eye xpeek__eye--l")}
      {img("eye-r", "xpeek__eye xpeek__eye--r")}
      <button type="button" className="xpeek__hit" aria-label="Merry Christmas from Beta" onClick={play} />
    </div>
  );
};
