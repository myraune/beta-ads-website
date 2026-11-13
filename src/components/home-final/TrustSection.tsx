import React, { useEffect, useRef } from "react";
import { A, Arrow } from "./FinalChrome";
import { ClipReviewPanel } from "./product-panels";

/* Verification and brand safety on the homepage, in the /brand-safety style:
   the real Clip Review (the Norwegian Samsung clip, rated no risk) beside the
   per-channel risk card. Both run a short looping demo, after LIVAD's brand
   page: a scan finds the overlay and verifies it, the transcript and the
   checks come in, the clip is rated; one channel drifts, is flagged and
   removed. Example channels, as on /brand-safety. */

type Risk = "No risk" | "Low" | "Medium" | "High";
const BANDS: Risk[] = ["No risk", "Low", "Medium", "High"];
const CHANNELS: { name: string; plays: number; split: [number, number, number, number] }[] = [
  { name: "Channel A", plays: 64, split: [88, 12, 0, 0] },
  { name: "Channel B", plays: 51, split: [76, 20, 4, 0] },
  { name: "Channel C", plays: 47, split: [91, 9, 0, 0] },
  { name: "Channel D", plays: 38, split: [42, 31, 19, 8] },
];

export const TrustSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  // The loop runs only while the section is on screen. The prerender
  // (webdriver) and reduced motion keep the finished, static state.
  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver || !("IntersectionObserver" in window)) return;
    el.classList.add("armed");
    const io = new IntersectionObserver(([e]) => el.classList.toggle("play", e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove("armed", "play"); };
  }, []);

  return (
    <section className="ch trust" id="verification" aria-label="Verification and brand safety" ref={ref}>
      <header className="ch__h">
        <h2><b>Know what was said</b> <span>around every ad.</span></h2>
        <div>
          <p>Every play is clipped and checked on screen. The speech around it is transcribed, translated into English and rated for risk, play by play and channel by channel.</p>
          <div className="qlinks">
            <A className="qlink" href="/brand-safety">Brand safety <Arrow /></A>
            <A className="qlink" href="/campaign-compliance">Setup verification <Arrow /></A>
          </div>
        </div>
      </header>

      <div className="trust__grid">
        <div className="trust__clip">
          <ClipReviewPanel variant="clean" />
        </div>

        <div className="panel dui trust__risk" role="img" aria-label="Risk around ad plays, by channel: channels A to C sit in no or low risk; channel D has 27% of plays rated medium or high, is flagged and its ads are removed. Example UI with example channels.">
          <div className="tr__h">
            <b>Risk around ad plays, by channel</b>
            <span className="tr__key">{BANDS.map((k, i) => <span key={k}><i className={`b${i}`} />{k}</span>)}</span>
          </div>
          <div className="tr__rows">
            {CHANNELS.map((c, n) => (
              <div key={c.name} className={`tr__row${n === 3 ? " tr__row--drift" : ""}`} style={{ "--n": n } as React.CSSProperties}>
                <span className="tr__name">{c.name}<small>{c.plays} plays</small></span>
                <span className="tr__bar">{c.split.map((v, i) => v > 0 && <i key={i} className={`b${i}`} style={{ width: `${v}%` }} />)}</span>
                <span className="tr__state">{n === 3 ? <><em className="on">Ads on</em><em className="off">Removed</em></> : <em className="on">Ads on</em>}</span>
              </div>
            ))}
          </div>
          <div className="tr__note"><b>Channel D:</b> 27% of plays rated medium or high, mostly swearing. Taken out of the campaign mid-flight.</div>
          <ol className="tr__steps">
            <li><b>Clipped</b><span>Every ad play recorded on every channel.</span></li>
            <li><b>Verified</b><span>Overlay checked on screen. Plays that did not show are not billed.</span></li>
            <li><b>Rated</b><span>No, low, medium or high risk, in any language the stream ran in.</span></li>
          </ol>
          <p className="tr__ex">Example UI with example channels.</p>
        </div>
      </div>
    </section>
  );
};
