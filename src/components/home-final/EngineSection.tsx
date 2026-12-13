import React, { useEffect, useRef } from "react";
import { A, Arrow } from "./FinalChrome";
import { KickMark, TwitchMark, YouTubeMark } from "./marks";

/* The product as one system (after the engine diagram on enlacelabs.ai): what
   you bring on the left, the four steps Beta Ads runs in the middle under their
   3D pictures (from the light banner series, ~/dev/beta-marketing-banners),
   where it plays on the right. One 7.2 s CSS loop (home-wide.css) under .play,
   only while on screen: the three inputs light up and run in along the wires,
   the !glorious chip stops at each step while its picture lifts and the status
   line says what is happening, then the signal fans out to Twitch, YouTube and
   Kick. The prerender and reduced motion get the finished picture. Glorious
   figures are from its case page (25 creators, 137K+ views). */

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
const WIRE_IN = ["M0 32 H64", "M0 96 C32 96 32 32 64 32", "M0 160 C40 160 24 32 64 32"];
const WIRE_OUT = ["M0 32 H64", "M0 32 C32 32 32 96 64 96", "M0 32 C24 32 40 160 64 160"];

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
        <div className="eng__arts" aria-hidden="true">
          {STEPS.map((s, i) => (
            <img key={s.art} className="eng__art" style={{ "--i": i } as React.CSSProperties} src={`/home/art/${s.art}.webp`} alt="" width={960} height={860} loading="lazy" decoding="async" />
          ))}
        </div>

        <div className="eng__col eng__col--in">
          <div className="eng__k">You bring</div>
          <ul className="eng__list eng__list--in">
            {IN.map(([t, d], i) => (
              <li key={t} className={i === 0 ? "on" : undefined} style={{ "--i": i } as React.CSSProperties}><b>{t}</b><span>{d}</span></li>
            ))}
          </ul>
        </div>

        <svg className="eng__wire eng__wire--in" viewBox="0 0 64 192" preserveAspectRatio="none" aria-hidden="true">
          {WIRE_IN.map((d) => <path key={d} d={d} />)}
          {WIRE_IN.map((d, i) => <path key={`h${d}`} className="hot" d={d} pathLength={1} style={{ "--i": i } as React.CSSProperties} />)}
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
          {WIRE_OUT.map((d) => <path key={d} d={d} />)}
          {WIRE_OUT.map((d) => <path key={`h${d}`} className="hot" d={d} pathLength={1} />)}
        </svg>

        <div className="eng__col eng__col--out">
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
