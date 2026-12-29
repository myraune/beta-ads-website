import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { A, Arrow, BookDemo, FinalFooter, FinalNav, LOGO_DARK, LOGO_LIGHT } from "./FinalChrome";
import { HERO_POSTER, startHeroPlayer } from "./heroPlayer";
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
import { ShowSection } from "./ShowSection";
import { GallerySection } from "./GallerySection";
import { FormatsSection } from "./FormatsSection";
import { ClipSection } from "./ClipSection";
import { ChapterNav } from "./ChapterNav";
import "./enter.css";
import { SiteIntro } from "./SiteIntro";
import { HeroPeek, HeroSnow } from "./xmas";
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

/** The three hero films, in HERO_CLIPS order (heroPlayer.ts): the workspace,
    the campaign and the stream chat that go with each. Chat rows are
    illustrative; the !command answer carries the brand's real site. */
type Chat = [string, string];
const HERO_BRANDS: { ws: string; name: string; chat: Chat[]; cmd: string; answer: string; url: string; late: Chat }[] = [
  {
    ws: "T", name: "Tørst",
    chat: [["flash", "hey"], ["erraa", "yoooo"], ["effects25", "hi chat"], ["yaklama", "that looks so clean"], ["lafter", "insane"], ["kva3w", "what drink is that?"], ["matlaksen", "W"]],
    cmd: "!torst", answer: "Tørst, the Norwegian energy drink", url: "torstdrikke.no", late: ["spacegamer98", "getting one after stream"],
  },
  {
    ws: "B", name: "Battery",
    chat: [["nordicnils", "evening chat"], ["s4ra", "hii"], ["mikkel_tv", "LETS GO"], ["pixelpia", "that splash tho"], ["frostbyte", "clean"], ["jonas88", "what energy is that?"], ["kaisa", "0 to 100 lol"]],
    cmd: "!battery", answer: "Battery Energy Drink, from 0 to 100", url: "battery.fi", late: ["lumi", "need one for this stream"],
  },
  {
    ws: "A", name: "AORUS",
    chat: [["henrik_tv", "back again"], ["vexa", "hi chat"], ["ola_g", "o7"], ["r0nja", "that GPU just flew in"], ["bluefox", "sheesh"], ["marius", "is that a 5090?"], ["kid_k", "W setup"]],
    cmd: "!aorus", answer: "AORUS GeForce RTX 5090 INFINITY", url: "aorus.com", late: ["tobias", "my 2070 is crying"],
  },
];

const Chevron: React.FC<{ left?: boolean }> = ({ left }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d={left ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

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
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const drawRef = useRef<() => void>(() => {});
  const goRef = useRef<(i: number) => void>(() => {});
  // Touch start point on the hero player, for a sideways swipe to switch concept.
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const hpRef = useRef<HTMLDivElement>(null);
  const [clip, setClip] = useState(0);
  // Counts switches, so the chat re-mounts (and plays in) even when the films
  // come back round to the first one.
  const [turn, setTurn] = useState(0);
  const [canSwitch, setCanSwitch] = useState(false);
  const b = HERO_BRANDS[clip];
  const bgRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  // Release the held entrance now that React has mounted (index.html holds it so
  // start-up work can't freeze it). If its 1.5 s fallback already started it on
  // the prerendered hero, shift the new hero's clock so it carries on instead.
  // The entrance is for the first load only: when it is over the class goes,
  // so coming back to "/" inside the site gets the normal page transition.
  // (A timer, not an unmount cleanup: StrictMode remounts in development.)
  useLayoutEffect(() => {
    const w = window as Window & { __beT0?: number };
    const h = document.documentElement;
    if (!h.classList.contains("ba-enter")) return;
    // Continue the entrance where the prerendered page already got to.
    const off = h.dataset.pre && w.__beT0 != null ? Math.round(performance.now() - w.__beT0) : 0;
    if (off) h.style.setProperty("--he-off", `${off}ms`);
    window.setTimeout(() => { h.classList.remove("ba-enter"); h.style.removeProperty("--he-off"); }, Math.max(0, 2000 - off));
  }, []);

  // Hero window rise, scroll reveals, hero player and the in-view videos.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const level = motionLevel();
    const motion = level === "full";
    const cleanups: (() => void)[] = [startHomeStory(root, level)];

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
      const player = startHeroPlayer(canvas, spot, hv, level !== "none", hpRef.current, (i) => {
        setClip(i);
        setTurn((t) => t + 1);
      });
      drawRef.current = player.draw;
      goRef.current = player.go;
      setCanSwitch(level !== "none");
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
            <HeroPeek />
            <div
              className="hp dui"
              ref={hpRef}
              role="group"
              aria-roledescription="carousel"
              aria-label="The Beta Ads platform, with concept overlays we made: animated brand overlays running inside Twitch streams, verified on stream, with a viewer's chat command answered in chat."
            >
              <aside className="hp-side" aria-hidden="true">
                <div className="hp-brand">
                  <img className="for-light" src={LOGO_LIGHT} alt="" width={74} height={18} />
                  <img className="for-dark" src={LOGO_DARK} alt="" width={74} height={18} />
                </div>
                <div className="hp-ws">
                  <span className="ws__tile">{b.ws}</span>{b.name}<span className="hp-ws-caret" />
                </div>
                <ul className="hp-nav">
                  <li><i />Dashboard</li>
                  <li><i />Streamer Explorer</li>
                  <li className="on"><i />Campaigns</li>
                  {HERO_BRANDS.map((x, i) => (
                    <li key={x.name} className={i === clip ? "sub cur" : "sub dim"}>
                      {i === clip && <span className="live-dot" />}{x.name}
                    </li>
                  ))}
                  <li><i />Streamer lists</li>
                  <li><i />Reports</li>
                </ul>
                <div className="hp-foot">Client login</div>
              </aside>
              <div className="hp-main">
                <div className="hp-bar">
                  <span className="hp-crumb">Campaigns</span>
                  <span className="hp-sep">/</span>
                  <span className="hp-title" aria-live="polite">{b.name}</span>
                  <span className="hp-live hp-live--concept">CONCEPT</span>
                  <span className="hp-right">Rendered in OBS</span>
                </div>
                <div className="hp-body">
                  <div
                    className="hp-player"
                    onTouchStart={(e) => { const t = e.touches[0]; swipeRef.current = { x: t.clientX, y: t.clientY }; }}
                    onTouchEnd={(e) => {
                      const s = swipeRef.current; swipeRef.current = null;
                      if (!s || !canSwitch) return;
                      const t = e.changedTouches[0]; const dx = t.clientX - s.x, dy = t.clientY - s.y;
                      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) goRef.current(clip + (dx < 0 ? 1 : -1));
                    }}
                  >
                    <video
                      id="hp-src"
                      className="hp-src"
                      ref={heroVideoRef}
                      muted
                      playsInline
                      preload="none"
                      poster={HERO_POSTER}
                      aria-hidden="true"
                      tabIndex={-1}
                    />
                    <canvas id="hp-stream" ref={canvasRef} aria-hidden="true" />
                    <div className="hp-spot off" id="hp-spot" ref={spotRef} aria-hidden="true">
                      <Corners />
                      <span className="hp-spot-l"><span className="live-dot" />Overlay verified on stream</span>
                    </div>
                    {canSwitch && (
                      <>
                        <button type="button" className="hp-arrow hp-arrow--prev" aria-label={`Previous: ${HERO_BRANDS[(clip + 2) % 3].name}`} onClick={() => goRef.current(clip - 1)}>
                          <Chevron left />
                        </button>
                        <button type="button" className="hp-arrow hp-arrow--next" aria-label={`Next: ${HERO_BRANDS[(clip + 1) % 3].name}`} onClick={() => goRef.current(clip + 1)}>
                          <Chevron />
                        </button>
                      </>
                    )}
                  </div>
                  <aside className="hp-chat" aria-hidden="true">
                    <div className="hp-chat-h">Stream chat</div>
                    <ol className={turn ? "hp-msgs swap" : "hp-msgs"} key={turn}>
                      {b.chat.map(([u, m]) => <li key={u}><b>{u}</b>{m}</li>)}
                      <li className="cmd ask"><b>queendr82</b><code>{b.cmd}</code></li>
                      <li className="cmd answer"><b className="bot">beta ads</b>{b.answer} <span className="url">{b.url}</span></li>
                      <li className="late"><b>{b.late[0]}</b>{b.late[1]}</li>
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
          <EngineSection />
          <FormatsSection />
          <ClipSection />
        </div>

        <div className="band band--light band--paper band--from-paper">
          <NetworkSection />
          <TrustSection />
        </div>

        <div className="band band--light band--paper band--from-paper">
          <ShowSection />
          <GallerySection />
        </div>

        <div className="band band--light band--sand band--from-paper">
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
      <HeroSnow />
    </div>
  );
};
