import React, { useEffect, useRef } from "react";
import { A, Arrow } from "./FinalChrome";

/* The four steps of a campaign in a row, each under its own 3D picture (from
   the light banner series, ~/dev/beta-marketing-banners). A marker travels the
   line and stops at each step while the status line says what is happening. One
   5.2 s CSS loop (home-wide.css) under .play, only while on screen. The prerender
   and reduced motion get the finished picture. Glorious figures are from its
   case page (25 creators, 137K+ views). */

/* The four steps are also the chapters of the page: each one links down to
   its section, and the same numbered dot marks that section. */
const STEPS: { t: string; art: string; d: string; li: string[]; href: string }[] = [
  { t: "Format", art: "format", d: "Pick one of seven formats inside the stream.", li: ["Overlay, VPP, sidebar, snipe", "Video, polls and trivia"], href: "#formats" },
  { t: "Streamers", art: "streamers", d: "Pick the streamers for your market.", li: ["39,000+ in Streamer Explorer", "Approve the list first"], href: "#network" },
  { t: "Verify", art: "verify", d: "Every stream is checked on air.", li: ["Overlay found on screen", "Each play clipped", "Speech rated for risk"], href: "#verification" },
  { t: "Report", art: "report", d: "Live dashboard, then one PDF.", li: ["Completed views", "Clicks and chat mentions"], href: "#tour" },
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
    // Animation candidates while we pick one: /?eng=1 ... /?eng=3.
    const v = Number(new URLSearchParams(window.location.search).get("eng"));
    if (v >= 1 && v <= 3) el.classList.add(`eng--v${v}`);
    const io = new IntersectionObserver(([e]) => el.classList.toggle("play", e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove("armed", "play", "eng--v1", "eng--v2", "eng--v3"); };
  }, []);

  return (
    <section className="eng" id="how" aria-label="How a campaign runs" ref={ref}>
      <header className="wide-h">
        <h2><b>Creative in, report out.</b> <span>Four steps, one login.</span></h2>
        <div>
          <p>Find the streamers, launch the overlay and read the report. One login for Twitch, YouTube and Kick.</p>
          <div className="qlinks">
            <A className="pbtn" href="/campaign-builder">See it in the platform <Arrow /></A>
            <A className="qlink" href="/streamer-explorer">Streamer Explorer <Arrow /></A>
          </div>
        </div>
      </header>

        <div className="eng__mid">
          <div className="eng__steps">
            <span className="eng__line" aria-hidden="true" />
            <span className="eng__chip" aria-hidden="true">!glorious</span>
            {STEPS.map((s, i) => (
              <div className="eng__step" key={s.t} style={{ "--i": i } as React.CSSProperties}>
                <img className="eng__art" src={`/home/art/${s.art}.webp`} alt="" width={960} height={860} loading="lazy" decoding="async" />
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
    </section>
  );
};
