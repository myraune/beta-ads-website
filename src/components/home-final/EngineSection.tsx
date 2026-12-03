import React, { useEffect, useRef } from "react";
import { A, Arrow } from "./FinalChrome";
import { KickMark, TwitchMark, YouTubeMark } from "./marks";

/* The whole product in one full-width picture (after the engine diagram on
   enlacelabs.ai): what you bring on the left, the four steps Beta Ads runs in
   the middle, where it plays on the right. A !glorious chip travels the line
   and stops at each step while the status line says what is happening. One
   8 s CSS loop (home-wide.css) under .play, only while on screen. The prerender
   and reduced motion get the finished picture. Glorious figures are from its
   case page (25 creators, 137K+ views). */

/* The four steps are also the chapters of the page: each one links down to
   its section, and the same numbered dot marks that section. */
const STEPS: { t: string; d: string; li: string[]; href: string }[] = [
  { t: "Format", d: "Pick one of seven formats inside the stream.", li: ["Overlay, VPP, sidebar, snipe", "Video, polls and trivia"], href: "#formats" },
  { t: "Streamers", d: "Pick the streamers for your market.", li: ["39,000+ in Streamer Explorer", "Approve the list first"], href: "#network" },
  { t: "Verify", d: "Every stream is checked on air.", li: ["Overlay found on screen", "Each play clipped", "Speech rated for risk"], href: "#verification" },
  { t: "Report", d: "Live dashboard, then one PDF.", li: ["Completed views", "Clicks and chat mentions"], href: "#tour" },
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
          <p>Find the streamers, launch the overlay and read the report. One login for Twitch, YouTube and Kick.</p>
          <div className="qlinks">
            <A className="pbtn" href="/campaign-builder">See it in the platform <Arrow /></A>
            <A className="qlink" href="/streamer-explorer">Streamer Explorer <Arrow /></A>
          </div>
        </div>
      </header>

      <div className="eng__grid">
        <div className="eng__col">
          <div className="eng__k">You bring</div>
          <ul className="eng__list">
            <li className="on"><b>Your creative</b><span>Image, video or animation</span></li>
            <li><b>Your link</b><span>Where !brand sends viewers</span></li>
            <li><b>Your market</b><span>Country, audience and budget</span></li>
          </ul>
        </div>

        <svg className="eng__wire" viewBox="0 0 64 192" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 32 H64" /><path d="M0 96 C32 96 32 32 64 32" /><path d="M0 160 C40 160 24 32 64 32" />
        </svg>

        <div className="eng__mid">
          <div className="eng__k">Beta Ads</div>
          <div className="eng__steps">
            <span className="eng__line" aria-hidden="true" />
            <span className="eng__chip" aria-hidden="true">!glorious</span>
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

        <svg className="eng__wire eng__wire--out" viewBox="0 0 64 192" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 32 H64" /><path d="M0 32 C32 32 32 96 64 96" /><path d="M0 32 C24 32 40 160 64 160" />
        </svg>

        <div className="eng__col">
          <div className="eng__k">Plays on</div>
          <ul className="eng__list eng__list--out">
            <li><TwitchMark /><b>Twitch</b></li>
            <li><YouTubeMark /><b>YouTube Live</b></li>
            <li><KickMark /><b>Kick</b></li>
          </ul>
        </div>
      </div>
    </section>
  );
};
