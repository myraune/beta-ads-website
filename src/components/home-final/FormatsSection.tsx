import React, { useEffect, useRef } from "react";
import { A, Arrow, BookDemo } from "./FinalChrome";
import { PosterVideo } from "./lazyMedia";
import { Chapter } from "./Chapter";

/* Chapter 01: the seven formats of the platform (the LIVAD line-up, Nov 2026),
   as a product line-up after apple.com/iphone: one card per format, four
   across and two rows so all seven are seen at once, the eighth slot books a
   demo. A card's loop plays while it is pointed at or focused.
   Rich Media and Interactive are our own campaigns (Samsung S25, Surfshark
   Finland); the rest are LIVAD renders, which we may use. Sidebar and
   Interactive are stills (the Surfshark recap film turns into a stats graphic
   after one second, so it is not a format loop).
*/

type F = { n: string; name: string; short: string; fun: string; d: string; is: [string, string]; spec: [string, string]; fit: [string, string]; cap: string; vid?: string; img: string; isNew?: boolean; fav?: boolean };

const FORMATS: F[] = [
  { n: "01", name: "Virtual Product Placement", short: "Product in the room", isNew: true, fun: "Awareness", d: "A 3D model of the product placed into the creator's own room, lit and tracked to the scene. It sits in the broadcast like anything else on the desk.", is: ["3D product model", "In the creator's own room"], spec: ["Built per brand", "Lit and tracked to the scene"], fit: ["Product launches", "Being seen in use"], cap: "Coca-Cola and six more brands · Virtual product placement", vid: "/home/formats/vpp-coke", img: "/home/formats/vpp-coke.webp" },
  { n: "02", name: "Rich Media", fav: true, short: "Animated overlay", fun: "Awareness", d: "An animated overlay timed to the moment in the stream, with its own chat command so viewers type !yourbrand and get the link.", is: ["Animated overlay", "With a !brand command"], spec: ["1920 × 1080, transparent", "Timed to the moment"], fit: ["Launches", "Share of voice"], cap: "Samsung Galaxy S25 · Rich media", vid: "/home/samsung-s25-stream-a", img: "/home/samsung-s25-rich-poster.webp" },
  { n: "03", name: "Sidebar", short: "Panel beside the stream", fun: "Consideration", d: "A vertical panel beside the broadcast, with room for the product, the price and a call to action, on screen long enough to be read.", is: ["Vertical panel", "Beside the broadcast"], spec: ["300 × 1080", "Static or animated"], fit: ["Offers", "Pricing"], cap: "McDonald's · Sidebar", img: "/home/formats/sidebar-mcdonalds.webp" },
  { n: "04", name: "Snipe", short: "Band along the bottom", fun: "Reach", d: "A horizontal band along the bottom of the broadcast. Light enough to sit over live gameplay, big enough to carry a message and a code.", is: ["Horizontal band", "Along the bottom of the frame"], spec: ["1920 × 250", "Sits over live gameplay"], fit: ["Scale", "Frequency"], cap: "eBay Live · Snipe", vid: "/home/formats/snipe-ebay-matt", img: "/home/formats/snipe-ebay-matt.webp" },
  { n: "05", name: "Video overlay", short: "Your video in the stream", fun: "Awareness", d: "The campaign video plays inside the live stream, without stopping the content around it.", is: ["Your campaign video", "Inside the live stream"], spec: ["640 × 360", "Up to 5 minutes"], fit: ["Video views", "Completion"], cap: "Sadia · Video overlay", vid: "/home/formats/video-sadia-lestat", img: "/home/formats/video-sadia-lestat.webp" },
  { n: "06", name: "Interactive", short: "A poll in chat", fun: "Participation", d: "A poll in the stream chat. Viewers vote where they already are, and you get the answers per channel in the report.", is: ["A poll in chat", "Viewers vote where they are"], spec: ["Two to five options", "Results in the report"], fit: ["Audience choice", "Vote data"], cap: "Surfshark Finland · 2,833 answers in 14 chats", img: "/lovable-uploads/case-surfshark-finland/poll-chat-command.webp" },
  { n: "07", name: "Trivia", short: "Branded quiz", fun: "Participation", d: "A branded quiz across the broadcast, with a leaderboard, a timer and a prize pool. Built per campaign.", is: ["Branded quiz", "Leaderboard, timer, prize pool"], spec: ["Built per campaign", "Runs for the whole flight"], fit: ["Time with the brand", "Brand education"], cap: "Burger King · Trivia", vid: "/home/formats/trivia-burgerking", img: "/home/formats/trivia-burgerking.webp" },
];

export const FormatsSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  // One card plays at a time: while the section is on screen the loops take
  // turns, 5 s each, and the playing card is marked in red. Pointing at or
  // focusing a card plays that one instead; the turns go on from there.
  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver) return;
    // Stills take their turn too, so the red frame always sits on the card
    // that is pointed at, never on another one.
    const cards = [...el.querySelectorAll<HTMLElement>(".fcard:not(.fcard--demo)")];
    if (!cards.length) return;
    const vid = (i: number) => cards[i].querySelector("video");
    let cur = -1, timer = 0, seen = false, held = false;
    const play = (i: number) => {
      if (cur >= 0 && cur !== i) { cards[cur].classList.remove("is-on"); vid(cur)?.pause(); }
      cur = i;
      cards[i].classList.add("is-on");
      const v = vid(i);
      if (v) { v.preload = "auto"; v.muted = true; v.play().catch(() => {}); }
    };
    const next = () => {
      window.clearTimeout(timer);
      if (!seen || held) return;
      play((cur + 1) % cards.length);
      timer = window.setTimeout(next, 5000);
    };
    const stopAll = () => { window.clearTimeout(timer); if (cur >= 0) { cards[cur].classList.remove("is-on"); vid(cur)?.pause(); } };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) { if (cur >= 0) cur--; next(); } else stopAll();
    }, { threshold: 0.3 });
    io.observe(el.querySelector(".fcards")!);
    const off: (() => void)[] = [() => io.disconnect(), () => window.clearTimeout(timer)];
    cards.forEach((c, i) => {
      const hold = () => { held = true; window.clearTimeout(timer); play(i); };
      const free = () => { held = false; window.clearTimeout(timer); timer = window.setTimeout(next, 2500); };
      c.addEventListener("pointerenter", hold); c.addEventListener("pointerleave", free);
      c.addEventListener("focusin", hold); c.addEventListener("focusout", free);
      off.push(() => { c.removeEventListener("pointerenter", hold); c.removeEventListener("pointerleave", free); c.removeEventListener("focusin", hold); c.removeEventListener("focusout", free); });
    });
    return () => { off.forEach((f) => f()); stopAll(); cards.forEach((c) => c.classList.remove("is-on")); };
  }, []);

  return (
    <section className="fmt" id="formats" ref={ref}>
      <header className="wide-h">
        <div>
          <Chapter n="01" t="Format" />
          <h2><b>Seven formats</b> <span>inside the stream.</span></h2>
        </div>
        <div>
          <p>Every format runs inside the live stream itself, so it is not skipped and not removed by ad blockers.</p>
          <A className="pbtn" href="/campaign-builder">See it in the platform <Arrow /></A>
        </div>
      </header>

      <ul className="fcards">
        {FORMATS.map((f) => (
          <li className="fcard" key={f.n} tabIndex={0} aria-label={`${f.name}: ${f.short}`}>
            <div className="fcard__media">
              {f.vid && <span className="fcard__live" aria-hidden="true"><i />Playing</span>}
              {(f.fav || f.isNew) && <span className={f.fav ? "fcard__tag fcard__tag--fav" : "fcard__tag"}>{f.fav ? "Our favourite" : "New"}</span>}
              {f.vid ? (
                <PosterVideo muted loop playsInline preload="none" poster={f.img} aria-hidden="true" tabIndex={-1}>
                  <source src={`${f.vid}.mp4`} type="video/mp4" />
                </PosterVideo>
              ) : (
                <img src={f.img} alt="" loading="lazy" decoding="async" width={1280} height={720} />
              )}
            </div>
            <div className="fcard__body">
              <b>{f.name}</b>
              <p className="fcard__d">{f.short}. Good for {f.fit[0].toLowerCase()}{f.fit[1] ? `, ${f.fit[1].toLowerCase()}` : ""}.</p>
              <p className="fcard__spec">{f.spec[0]}</p>
            </div>
          </li>
        ))}
        <li className="fcard fcard--demo">
          <b>Not sure which one fits?</b>
          <span>We pick the format with you in the first call.</span>
          <BookDemo className="btn btn--light">Book a demo <Arrow /></BookDemo>
        </li>
      </ul>
    </section>
  );
};
