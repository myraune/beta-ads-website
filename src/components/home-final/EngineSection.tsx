import React, { useEffect, useRef, useState } from "react";
import { A, Arrow } from "./FinalChrome";
import { KickMark, TwitchMark, YouTubeMark } from "./marks";

/* The product as one system (after the engine diagram on enlacelabs.ai): what
   you bring on the left, the four steps Beta Ads runs in the middle under their
   3D pictures (from the light banner series, ~/dev/beta-marketing-banners),
   where it plays on the right. One 5.6 s CSS loop (home-wide.css) under .play,
   only while on screen: the three input wires draw in red and meet in one
   line, a glowing head runs it through the four steps and pops each number,
   then it splits into three wires and a glint runs over the Twitch, YouTube and Kick logos. The prerender and reduced motion get the still diagram. */

/* The four steps are also the chapters of the page: each one links down to
   its section, and the same numbered dot marks that section. */
const STEPS: { t: string; art: string; d: string; li: string[]; href: string }[] = [
  { t: "Format", art: "format", d: "Pick one of seven formats inside the stream.", li: ["Overlay, VPP, sidebar, snipe", "Video, polls and trivia"], href: "#formats" },
  { t: "Streamers", art: "streamers", d: "Pick the streamers for your market.", li: ["39,000+ in Streamer Explorer", "Approve the list first"], href: "#network" },
  { t: "Verify", art: "verify", d: "Every stream is checked on air.", li: ["Overlay found on screen", "Each play clipped", "Speech rated for risk"], href: "#verification" },
  { t: "Report", art: "report", d: "Live dashboard, then one PDF.", li: ["Completed views", "Clicks and chat mentions"], href: "#tour" },
];

const IN: [string, string][] = [
  ["Your creative", "Image, video or animation"],
  ["Your link", "Where !brand sends viewers"],
  ["Your market", "Country, audience and budget"],
];
/* The wires are drawn at the column's real pixel width (w), not stretched
   from a fixed 64-wide box: a stretched path with a non-scaling stroke makes
   the red draw-in stop short of the ends and sit beside the grey track. */
const WIRE_IN = (w: number) => [`M0 32 H${w}`, `M0 96 C${w / 2} 96 ${w / 2} 32 ${w} 32`, `M0 160 C${w * 0.62} 160 ${w * 0.38} 32 ${w} 32`];
const WIRE_OUT = (w: number) => [`M0 32 H${w}`, `M0 32 C${w / 2} 32 ${w / 2} 96 ${w} 96`, `M0 32 C${w * 0.38} 32 ${w * 0.62} 160 ${w} 160`];

const Wire: React.FC<{ side: "in" | "out" }> = ({ side }) => {
  const ref = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(64);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(([e]) => { const n = Math.round(e.contentRect.width); if (n > 0) setW(n); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const paths = (side === "in" ? WIRE_IN : WIRE_OUT)(w);
  return (
    <svg ref={ref} className={`eng__wire eng__wire--${side}`} viewBox={`0 0 ${w} 192`} aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} />)}
      {paths.map((d, i) => <path key={`h${i}`} className="hot" d={d} pathLength={1} />)}
      {/* A glowing head rides each wire as it draws (CSS offset-path). */}
      {paths.map((d, i) => <circle key={`d${i}`} className="head" r={4.5} style={{ offsetPath: `path('${d}')` }} />)}
    </svg>
  );
};

/* Where it plays: each platform links to our page about advertising there. */
const OUT: [string, string, React.FC][] = [
  ["Twitch", "/twitch-advertising", TwitchMark],
  ["YouTube Live", "/youtube-advertising", YouTubeMark],
  ["Kick", "/kick-advertising", KickMark],
];

const STATUS = [
  "Format: a Glorious Model O3 overlay with !glorious",
  "Booked on 25 creators in three markets",
  "Stream 14 of 25: overlay found, play clipped",
  "Report ready: 137K+ completed views",
];

export const EngineSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("armed");
    const io = new IntersectionObserver(([e]) => el.classList.toggle("play", e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove("armed", "play"); };
  }, []);

  return (
    <section className="eng" id="how" aria-label="How a campaign runs" ref={ref}>
      <header className="wide-h">
        <h2><b>Creative in, report out.</b> <span>Four steps, one login.</span></h2>
        <div>
          <p>Send one creative and pick the streamers. We run it on every stream, check each play on screen and send the report when it ends.</p>
          <div className="qlinks">
            <A className="pbtn" href="/campaign-builder">See it in the platform <Arrow /></A>
            <A className="qlink" href="/streamer-explorer">Streamer Explorer <Arrow /></A>
          </div>
        </div>
      </header>

      <div className="eng__grid">
        <div className="eng__arts" aria-hidden="true">
          {STEPS.map((s) => (
            <img key={s.art} className="eng__art" src={`/home/art/${s.art}.webp`} alt="" width={480} height={430} loading="lazy" decoding="async" />
          ))}
        </div>

        <div className="eng__col eng__col--in">
          <div className="eng__k">You bring</div>
          <ul className="eng__list eng__list--in">
            {IN.map(([t, d]) => (
              <li key={t}><b>{t}</b><span>{d}</span></li>
            ))}
          </ul>
        </div>

        <Wire side="in" />

        <div className="eng__mid">
          <div className="eng__k">Beta Ads</div>
          <div className="eng__steps">
            <span className="eng__line" aria-hidden="true" />
            {STEPS.map((s, i) => (
              <div className="eng__step" key={s.t} style={{ "--i": i } as React.CSSProperties}>
                <i className="eng__dot">{i + 1}</i>
                <a className="eng__t" href={s.href}>{s.t} <Arrow /></a>
                <span>{s.d}</span>
                <ul>{s.li.map((l) => <li key={l}>{l}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="eng__status" aria-hidden="true">
            {STATUS.map((s, i) => <span key={s} style={{ "--i": i } as React.CSSProperties}>{s}</span>)}
          </p>
        </div>

        <Wire side="out" />

        <div className="eng__col eng__col--out">
          <div className="eng__k">Plays on</div>
          <ul className="eng__list eng__list--out">
            {OUT.map(([t, to, Mark], i) => (
              <li key={t} style={{ "--i": i } as React.CSSProperties}>
                <A href={to}><span className="eng__logo"><Mark /></span><b>{t}</b><Arrow /></A>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
