import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { A, Arrow, BookDemo, FinalFooter, FinalNav, LOGO_DARK, LOGO_LIGHT } from "./FinalChrome";
import { HERO_POSTER, HERO_VIDEO, startHeroPlayer } from "./heroPlayer";
import "./home-final.css";
import "./home-fix.css";
import "./home-story.css";
import { startHomeStory, type MotionLevel } from "./homeStory";
import { startHeroBg, type HeroBg } from "./heroBg";
import { NetworkSection } from "./NetworkSection";
import "./network.css";
import { TrustSection } from "./TrustSection";
import "./trust.css";
import { Corners } from "./panels";
import { EngineSection } from "./EngineSection";
import { StepsTabs, StepsMetro } from "./StepsSection";
import { ShowSection } from "./ShowSection";
import { GallerySection } from "./GallerySection";
import { ThreadMarks, startThread } from "./thread";
import { FormatsSection } from "./FormatsSection";
import { ChapterNav } from "./ChapterNav";
import "./enter.css";
import { SiteIntro } from "./SiteIntro";
import "./home-wide.css";

/* Homepage "31 Final / Platform" (approved static design in
   ~/dev/beta-ads-home-v3/31-final-platform), ported 1:1. Styles are scoped
   under .bf; behaviour from main.js lives in the effects below.

   Illustrative UI content inside the product mockups (streamer names, chat
   rows, poll question, verification rows) is carried from the design. */

/** Visible FAQ and the FAQPage JSON-LD on "/" both read this array. */
export const finalFaqs = [
  { q: "How is it priced?", a: "Per 1,000 animation views, with campaigns from 100,000 NOK. Undelivered views are refunded pro rata." },
  { q: "What counts as a view?", a: "A viewer watching while the animation fully played on Twitch, YouTube or Kick. That is what you pay for, and undelivered views are refunded pro rata. The banner and the !brand title stay on screen for the whole stream on top, not billed." },
  { q: "Can we choose the streamers?", a: "Search 39,000+ streamers in Streamer Explorer, and approve the streamer list on request before launch. You also get your own login to the live dashboard." },
  { q: "How is delivery checked?", a: "Each stream is checked on air for the overlay, and each ad play is recorded as a clip you can open in the report. Views that did not play are refunded." },
  { q: "What is in the report?", a: "Completed views, clicks, chat mentions of the brand translated and scored, and the verification clips. You get it as a live dashboard and a PDF you can forward." },
  { q: "Are clicks guaranteed?", a: "No. You buy completed views, and clicks and CTR are reported, not guaranteed." },
];

const LOGOS: [string, string, number][] = [
  ["samsung", "Samsung", 16],
  ["logitech", "Logitech", 28],
  ["komplett", "Komplett", 22],
  ["steelseries", "SteelSeries", 18],
  ["shure", "Shure", 20],
  ["glorious", "Glorious", 19],
  ["foodora", "foodora", 21],
  ["saily", "Saily", 26],
];

/** "none" for the build-time prerender (headless Chrome reports
    navigator.webdriver), so the static HTML is the finished page. "calm" under
    prefers-reduced-motion: the story still plays as fades, typing and counting,
    and videos play inside their frames, but nothing travels. "full" otherwise. */
const motionLevel = (): MotionLevel => {
  if (typeof window === "undefined" || navigator.webdriver) return "none";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "calm" : "full";
};

/** Headline words as separate pieces, so the entrance can bring them in one by one. */
const words = (ws: string[], from: number) =>
  ws.map((w, i) => (
    <React.Fragment key={w}>
      {i > 0 && " "}
      <i className="w" style={{ "--k": from + i } as React.CSSProperties}>{w}</i>
    </React.Fragment>
  ));

export const HomeFinal: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [stepsView, setStepsView] = useState<string | null>(null);
  useEffect(() => { setStepsView(new URLSearchParams(window.location.search).get("steps")); }, []);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const drawRef = useRef<() => void>(() => {});
  const bgRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  // Release the held entrance now that React has mounted (index.html holds it so
  // start-up work can't freeze it). If its 1.5 s fallback already started it on
  // the prerendered hero, shift the new hero's clock so it carries on instead.
  // The entrance is for the first load only: when it is over the class goes,
  // so coming back to "/" inside the site gets the normal page transition.
  // (A timer, not an unmount cleanup: StrictMode remounts in development.)
  useLayoutEffect(() => {
    const w = window as Window & { __beT0?: number; __beHold?: number };
    const h = document.documentElement;
    if (!h.classList.contains("ba-enter")) return;
    let off = 0;
    if (h.classList.contains("ba-hold")) {
      // Normal case: start now, from the first frame.
      window.clearTimeout(w.__beHold);
      h.classList.remove("ba-hold");
    } else if (h.dataset.pre && w.__beT0 != null) {
      // The 1.5 s fallback already started it on the prerendered page.
      off = Math.round(performance.now() - w.__beT0);
      h.style.setProperty("--he-off", `${off}ms`);
    }
    window.setTimeout(() => { h.classList.remove("ba-enter"); h.style.removeProperty("--he-off"); }, Math.max(0, 2000 - off));
  }, []);

  // Hero window rise, scroll reveals, hero player and the in-view videos.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const level = motionLevel();
    const motion = level === "full";
    const cleanups: (() => void)[] = [startHomeStory(root, level), startThread(root, level)];

    if (motion) {
      root.classList.add("js");
      const w = stageRef.current;
      // With the entrance (html.ba-enter, enter.css) the window has its own rise.
      if (w && !document.documentElement.classList.contains("ba-enter")) {
        w.classList.add("rise");
        requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add("in")));
      }
      const rv = new IntersectionObserver(
        (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }),
        { rootMargin: "0px 0px -8% 0px" },
      );
      root.querySelectorAll(".reveal").forEach((el) => rv.observe(el));
      cleanups.push(() => rv.disconnect());
    }

    const canvas = canvasRef.current, spot = spotRef.current, hv = heroVideoRef.current;
    if (canvas && spot && hv) {
      const player = startHeroPlayer(canvas, spot, hv, level !== "none");
      drawRef.current = player.draw;
      cleanups.push(player.destroy);
    }

    // Videos play muted, only while on screen. They play under reduced motion
    // too: they stay inside their frames, nothing on the page travels or
    // zooms. The format cards and the Verify panel run their own loops.
    root.querySelectorAll<HTMLVideoElement>("video:not(.hp-src):not(.det__vid)").forEach((v) => {
      if (v.closest(".fcard")) return;
      if (level === "none") { v.pause(); return; }
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; v.muted = true; v.play().catch(() => {}); }
          else v.pause();
        },
        { rootMargin: "120px" },
      );
      io.observe(v);
      cleanups.push(() => io.disconnect());
    });

    return () => cleanups.forEach((f) => f());
  }, []);

  // Hero background candidates while we pick one: /?bg=1 ... /?bg=5.
  useEffect(() => {
    const level = motionLevel(), c = bgRef.current;
    const bg = Number(new URLSearchParams(window.location.search).get("bg"));
    if (level === "none" || !c || !(bg >= 1 && bg <= 5)) return;
    return startHeroBg(c, bg as HeroBg, level === "calm", spotRef.current);
  }, []);

  // The canvas redraws on theme switch (as in the design).
  useEffect(() => { drawRef.current(); }, [resolvedTheme]);

  return (
    <div className="bf bf--home" ref={rootRef}>
      <FinalNav />

      <main id="main-content">
        {/* 1 HERO */}
        <section className="hero">
          <div className="hero__pin">
          <div className="hero__wash" aria-hidden="true" />
          <canvas className="hero__bg" ref={bgRef} aria-hidden="true" />
          <div className="hero__copy">
            <h1>
              <b>{words(["The", "platform"], 0)}</b> <span>{words(["for", "livestream", "ads."], 2)}</span>
            </h1>
            <p className="hero__sub">Find the streamers, launch the overlay and read the report. One login for Twitch, YouTube and Kick.</p>
            <div className="hero__cta">
              <BookDemo />
              <a className="tlink" href="#how">
                Take the tour <Arrow />
              </a>
            </div>
          </div>

          <div className="hp-stage" id="product" ref={stageRef}>
            <div className="hp-light" aria-hidden="true" />
            <div
              className="hp dui"
              role="img"
              aria-label="The Beta Ads platform: a live Samsung Galaxy S25 campaign. The animated overlay runs inside a Twitch stream, verified on stream, and a viewer's !samsung command is answered in chat."
            >
              <aside className="hp-side">
                <div className="hp-brand">
                  <img className="for-light" src={LOGO_LIGHT} alt="" width={74} height={18} />
                  <img className="for-dark" src={LOGO_DARK} alt="" width={74} height={18} />
                </div>
                <div className="hp-ws">
                  <span className="ws__tile">S</span>Samsung<span className="hp-ws-caret" />
                </div>
                <ul className="hp-nav">
                  <li><i />Dashboard</li>
                  <li><i />Streamer Explorer</li>
                  <li className="on"><i />Campaigns</li>
                  <li className="sub"><span className="live-dot" />Galaxy S25</li>
                  <li className="sub dim">Z Fold7</li>
                  <li><i />Streamer lists</li>
                  <li><i />Reports</li>
                </ul>
                <div className="hp-foot">Client login</div>
              </aside>
              <div className="hp-main">
                <div className="hp-bar">
                  <span className="hp-crumb">Campaigns</span>
                  <span className="hp-sep">/</span>
                  <span className="hp-title">Galaxy S25</span>
                  <span className="hp-live"><span className="live-dot" />LIVE</span>
                  <span className="hp-right">Rendered in OBS</span>
                </div>
                <div className="hp-body">
                  <div className="hp-player">
                    <video
                      id="hp-src"
                      className="hp-src"
                      ref={heroVideoRef}
                      muted
                      playsInline
                      loop
                      preload="none"
                      poster={HERO_POSTER}
                      aria-hidden="true"
                      tabIndex={-1}
                    >
                      <source src={HERO_VIDEO} type="video/mp4" />
                    </video>
                    <canvas id="hp-stream" ref={canvasRef} aria-hidden="true" />
                    <div className="hp-spot" id="hp-spot" ref={spotRef} aria-hidden="true">
                      <Corners />
                      <span className="hp-spot-l"><span className="live-dot" />Overlay verified on stream</span>
                    </div>
                  </div>
                  <aside className="hp-chat">
                    <div className="hp-chat-h">Stream chat</div>
                    <ol className="hp-msgs">
                      <li><b>flash</b>hei</li>
                      <li><b>erraa</b>yoooo</li>
                      <li><b>effects25</b>hey</li>
                      <li><b>yaklama</b>gud å stilig</li>
                      <li><b>lafter</b>rått!</li>
                      <li><b>kva3w</b>hva er det for en telefon?</li>
                      <li><b>matlaksen</b>deilig</li>
                      <li className="cmd ask"><b>queendr82</b><code>!samsung</code></li>
                      <li className="cmd answer"><b className="bot">beta ads</b>Sjekk ut nye Galaxy S25 Ultra <span className="url">samsung.com/no</span></li>
                      <li className="late"><b>spacegamer98</b>trenger faktisk en ny tlf</li>
                    </ol>
                    <div className="hp-input">Send a message</div>
                  </aside>
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>

        {/* 2 LOGOS */}
        <section className="logos" id="customers" aria-label="Brands and agencies">
          <ul className="lg">
            {LOGOS.map(([f, alt, h]) => (
              <li key={f}>
                <img src={`/lovable-uploads/logo-${f}-96.webp`} alt={alt} style={{ height: h }} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
          <p className="logos__ag">
            We also work with the agencies WPP Media, Publicis and dentsu.{" "}
            <A className="qlink" href="/case-studies">See all case studies <Arrow /></A>
          </p>
        </section>

        {/* The campaign in five chapters, each band one stretch of it:
            paper  overview, 01 Format
            paper  02 Streamers, 03 Verify (was a black ink band; one
                   background all the way down reads calmer)
            paper  04 Report, 05 Results
            sand   pricing, questions, book a demo */}
        <div className="band band--light band--paper band--from-page">
          <ThreadMarks spots={[[1.6, 16, .08], [98.4, 24, .06], [1.6, 40, .1], [98.4, 52, .12], [1.6, 66, .05], [98.4, 80, .09], [1.6, 92, .07]]} />
          {/* Comparing layouts for "Four steps, one login": ?steps=tabs or ?steps=metro. */}
          {stepsView === "tabs" ? <StepsTabs /> : stepsView === "metro" ? <StepsMetro /> : <EngineSection />}
          <FormatsSection />
        </div>

        <div className="band band--light band--paper band--from-paper">
          <ThreadMarks spots={[[98.4, 14, .1], [1.6, 26, .06], [98.4, 40, .12], [1.6, 54, .08], [98.4, 68, .1], [1.6, 82, .07], [98.4, 94, .09]]} />
          <NetworkSection />
          <TrustSection />
        </div>

        <div className="band band--light band--paper band--from-paper">
          <ThreadMarks spots={[[1.6, 18, .1], [98.4, 30, .07], [1.6, 46, .12], [98.4, 60, .06], [1.6, 74, .09], [98.4, 88, .08]]} />
          <ShowSection />
          <GallerySection />
        </div>

        <div className="band band--light band--sand band--from-paper">
        <ThreadMarks spots={[[98.4, 30, .08], [1.6, 46, .1], [98.4, 66, .06], [1.6, 86, .1], [98.4, 92, .07]]} />
        <div className="trio">
        {/* 5 BILLING */}
        <section className="sec" id="billing" aria-label="Billing and price">
          <div className="sec__h reveal">
            <h2><b>Pay for views</b> <span>that played.</span></h2>
          </div>
          <div className="tcards tcards--2 reveal">
            <div className="tcard tcard--static">
              <b>What you pay for</b>
              <span>A view is a viewer watching while the animation fully played. Anything undelivered is refunded pro rata.</span>
              <A className="qlink" href="/working-with-us">How billing works <Arrow /></A>
            </div>
            <div className="tcard tcard--static">
              <b>What it costs</b>
              <span>Campaigns start at 100,000 NOK, priced per 1,000 views that played. You get a quote for your market and budget before anything is booked.</span>
              <A className="qlink" href="/pricing">See pricing <Arrow /></A>
            </div>
          </div>
        </section>

        {/* 6 FAQ */}
        <section className="faq" id="faq" aria-label="Questions">
          <h2><b>Questions</b> <span>buyers ask</span></h2>
          <div className="faq__list">
            {finalFaqs.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 7 CLOSE */}
        <section className="close">
          <div className="close__in reveal">
            <img className="close__art" src="/home/art/logo.webp" alt="" width={680} height={465} loading="lazy" decoding="async" />
            <h2><b>Plan your first</b> <span>livestream campaign.</span></h2>
            <p>In 30 minutes we shortlist streamers for your market, show the overlay with your creative, and estimate delivery for your budget.</p>
            <div className="hero__cta">
              <BookDemo />
              <a className="tlink" href="mailto:sales@beta-ads.no" data-cta="email">sales@beta-ads.no</a>
            </div>
          </div>
        </section>
        </div>
        </div>
      </main>
      <ChapterNav />
      <SiteIntro />


      <FinalFooter />
    </div>
  );
};
