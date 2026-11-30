import React, { useEffect, useRef, useState } from "react";
import { A, Arrow } from "./FinalChrome";
import { PosterVideo } from "./lazyMedia";
import { Chapter } from "./Chapter";

/* Chapter 01: the seven formats of the platform (the LIVAD line-up, Nov 2026),
   laid out the way livadstream.com shows them: the list on the left, one
   stream on the right with what it is, the specs and what it is for under it.
   Rich Media and Interactive are our own campaigns (Samsung S25, Surfshark
   Finland); the rest are LIVAD renders, which we may use. Sidebar is a still.
   Under full motion the list moves on by itself while on screen, until
   someone picks one. */

type F = { n: string; name: string; fun: string; d: string; is: [string, string]; spec: [string, string]; fit: [string, string]; cap: string; vid?: string; img: string; isNew?: boolean };

const FORMATS: F[] = [
  { n: "01", name: "Virtual Product Placement", isNew: true, fun: "Awareness", d: "A 3D model of the product placed into the creator's own room, lit and tracked to the scene. It sits in the broadcast like anything else on the desk.", is: ["3D product model", "In the creator's own room"], spec: ["Built per brand", "Lit and tracked to the scene"], fit: ["Product launches", "Being seen in use"], cap: "Pepsi · Virtual product placement", vid: "/home/formats/vpp-pepsi", img: "/home/formats/vpp-pepsi.webp" },
  { n: "02", name: "Rich Media", fun: "Awareness", d: "An animated overlay timed to the moment in the stream, with its own chat command so viewers type !yourbrand and get the link.", is: ["Animated overlay", "With a !brand command"], spec: ["1920 × 1080, transparent", "Timed to the moment"], fit: ["Launches", "Share of voice"], cap: "Samsung Galaxy S25 · Rich media", vid: "/home/samsung-s25-stream-a", img: "/home/samsung-s25-stream-a.webp" },
  { n: "03", name: "Sidebar", fun: "Consideration", d: "A vertical panel beside the broadcast, with room for the product, the price and a call to action, on screen long enough to be read.", is: ["Vertical panel", "Beside the broadcast"], spec: ["300 × 1080", "Static or animated"], fit: ["Offers", "Pricing"], cap: "McDonald's · Sidebar", img: "/home/formats/sidebar-mcdonalds.webp" },
  { n: "04", name: "Snipe", fun: "Reach", d: "A horizontal band along the bottom of the broadcast. Light enough to sit over live gameplay, big enough to carry a message and a code.", is: ["Horizontal band", "Along the bottom of the frame"], spec: ["1920 × 250", "Sits over live gameplay"], fit: ["Scale", "Frequency"], cap: "eBay Live · Snipe", vid: "/home/formats/snipe-ebay-matt", img: "/home/formats/snipe-ebay-matt.webp" },
  { n: "05", name: "Video overlay", fun: "Awareness", d: "The campaign video plays inside the live stream, without stopping the content around it.", is: ["Your campaign video", "Inside the live stream"], spec: ["640 × 360", "Up to 5 minutes"], fit: ["Video views", "Completion"], cap: "Sadia · Video overlay", vid: "/home/formats/video-sadia-lestat", img: "/home/formats/video-sadia-lestat.webp" },
  { n: "06", name: "Interactive", fun: "Participation", d: "A poll in the stream chat. Viewers vote where they already are, and you get the answers per channel in the report.", is: ["A poll in chat", "Viewers vote where they are"], spec: ["Two to five options", "Results in the report"], fit: ["Audience choice", "Vote data"], cap: "Surfshark Finland · 2,833 answers in 14 chats", vid: "/videos/home-recap-surfshark-finland", img: "/videos/home-recap-surfshark-finland.webp" },
  { n: "07", name: "Trivia", fun: "Participation", d: "A branded quiz across the broadcast, with a leaderboard, a timer and a prize pool. Built per campaign.", is: ["Branded quiz", "Leaderboard, timer, prize pool"], spec: ["Built per campaign", "Runs for the whole flight"], fit: ["Time with the brand", "Brand education"], cap: "Burger King · Trivia", vid: "/home/formats/trivia-burgerking", img: "/home/formats/trivia-burgerking.webp" },
];

const AUTO_MS = 7000;

export const FormatsSection: React.FC = () => {
  const [on, setOn] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const picked = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      const go = e.isIntersecting && !picked.current;
      el.classList.toggle("ticking", go);
      if (go) timer = window.setInterval(() => setOn((n) => (n + 1) % FORMATS.length), AUTO_MS);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); window.clearInterval(timer); };
  }, []);

  // The visible format's loop plays; the others are display:none.
  useEffect(() => {
    const v = ref.current?.querySelector<HTMLVideoElement>(".fmt__pane:not([hidden]) video");
    if (v && !navigator.webdriver && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.preload = "auto"; v.muted = true; v.play().catch(() => {});
    }
  }, [on]);

  const pick = (i: number) => { picked.current = true; ref.current?.classList.remove("ticking"); setOn(i); };

  return (
    <section className="fmt" id="formats" ref={ref}>
      <header className="wide-h">
        <div>
          <Chapter n="01" t="Format" />
          <h2><b>Seven formats</b> <span>inside the stream.</span></h2>
        </div>
        <div>
          <p>Every format runs inside the live stream itself, so it is not skipped and not removed by ad blockers. Pick the one that fits the job.</p>
          <A className="pbtn" href="/campaign-builder">See it in the platform <Arrow /></A>
        </div>
      </header>

      <div className="fmt__grid">
        <div className="fmt__list" role="tablist" aria-label="Formats">
          {FORMATS.map((f, i) => (
            <button type="button" role="tab" key={f.n} id={`fmt-${f.n}`} aria-selected={i === on} aria-controls={`fmtp-${f.n}`} className={i === on ? "on" : ""} onClick={() => pick(i)}>
              <span className="fmt__bar" aria-hidden="true"><i key={on} /></span>
              <em>{f.n}</em>{f.name}{f.isNew && <small>New</small>}
            </button>
          ))}
        </div>

        <div className="fmt__stage">
          {FORMATS.map((f, i) => (
            <div className="fmt__pane" key={f.n} id={`fmtp-${f.n}`} role="tabpanel" aria-labelledby={`fmt-${f.n}`} hidden={i !== on}>
              <div className="fmt__head">
                <b>{f.name}</b>
                <span className="fmt__fun">{f.fun}</span>
              </div>
              <p className="fmt__d">{f.d}</p>
              <figure className="fmt__media">
                {f.vid ? (
                  <PosterVideo muted loop playsInline preload="none" poster={f.img} aria-hidden="true" tabIndex={-1}>
                    <source src={`${f.vid}.mp4`} type="video/mp4" />
                  </PosterVideo>
                ) : (
                  <img src={f.img} alt="" loading="lazy" decoding="async" width={1280} height={720} />
                )}
                <figcaption>{f.cap}</figcaption>
              </figure>
              <dl className="fmt__facts">
                <div><dt>What it is</dt><dd>{f.is[0]}</dd><dd>{f.is[1]}</dd></div>
                <div><dt>Specs</dt><dd>{f.spec[0]}</dd><dd>{f.spec[1]}</dd></div>
                <div><dt>Good for</dt><dd>{f.fit[0]}</dd><dd>{f.fit[1]}</dd></div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
