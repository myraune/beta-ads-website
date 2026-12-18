import React, { useEffect, useRef } from "react";
import { A, Arrow } from "./FinalChrome";
import { Chapter } from "./Chapter";

/* Verification and brand safety: one dark panel. The real Samsung Galaxy S25
   stream (video) is scanned, the overlay is found and
   verified, and what was said around it is transcribed, translated and rated.
   Beside it the verification record and the risk per channel. One shared 10 s
   loop (trust.css), after LIVAD's brand page. Static for the prerender and
   under reduced motion. Record tally and channels are example UI. */

const CHANNELS: { name: string; split: [number, number, number, number] }[] = [
  { name: "Channel A", split: [88, 12, 0, 0] },
  { name: "Channel B", split: [76, 20, 4, 0] },
  { name: "Channel C", split: [91, 9, 0, 0] },
  { name: "Channel D", split: [42, 31, 19, 8] },
];

/* Points the scan "reads" on its way down (x %, y %): shelf, face, mic, chair, overlay. */
const PINGS: [number, number][] = [[62, 14], [47, 34], [78, 60], [36, 58], [16, 70]];

export const TrustSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver || !("IntersectionObserver" in window)) return;
    el.classList.add("armed");
    const vid = el.querySelector<HTMLVideoElement>(".det__vid");
    const io = new IntersectionObserver(([e]) => {
      el.classList.toggle("play", e.isIntersecting);
      if (!vid) return;
      if (e.isIntersecting) { vid.preload = "auto"; vid.muted = true; vid.play().catch(() => {}); } else vid.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove("armed", "play"); };
  }, []);

  return (
    <section className="trust" id="verification" aria-label="Verification and brand safety" ref={ref}>
      <div className="trust__in">
        <header className="trust__h">
          <div>
            <Chapter n="03" t="Verify" />
            <h2><b>Every play checked.</b> <span>Every word around it rated.</span></h2>
          </div>
          <div>
            <p>Each ad play is clipped and checked on screen. The speech around it is transcribed, translated into English and rated for risk, play by play and channel by channel.</p>
            <div className="qlinks">
              <A className="pbtn" href="/campaign-compliance">See it in the platform <Arrow /></A>
              <A className="qlink" href="/brand-safety">Brand safety <Arrow /></A>
            </div>
          </div>
        </header>

        <div className="trust__grid">
          <figure className="det" role="img" aria-label="A Norwegian Samsung Galaxy S25 stream is scanned: the overlay is found and verified, the streamer says he switched to the S25 and the camera is insane, rated no risk.">
            <div className="det__frame">
              <video className="det__vid" muted loop playsInline preload="none" poster="/home/samsung-s25-stream-a-1280.webp" aria-hidden="true" tabIndex={-1}>
                <source src="/home/samsung-s25-stream-loop.mp4" type="video/mp4" />
              </video>
              <span className="det__grid" />
              <span className="det__scan"><i /></span>
              {PINGS.map(([x, y], n) => <span key={n} className="det__ping" style={{ left: `${x}%`, top: `${y}%`, "--n": n } as React.CSSProperties} />)}
              <span className="det__dim" />
              <span className="det__hit"><i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" /><em><b>Samsung overlay</b> 99.2 % match · 0:14</em></span>
              <span className="det__state"><i />Scanning</span>
              <span className="det__ok"><i />Verified</span>
              <div className="det__say">
                <span className="det__wave">{Array.from({ length: 18 }, (_, n) => <i key={n} style={{ "--n": n } as React.CSSProperties} />)}</span>
                <p className="det__no">Jeg har byttet til <mark>S25</mark> nå, kameraet er helt sinnssykt.</p>
                <p className="det__en">I have switched to the <mark>S25</mark> now, the camera is insane.</p>
              </div>
            </div>
          </figure>

          <aside className="tside">
            <div className="tside__box">
              <div className="tside__k">Verification record</div>
              <b className="tside__t">Samsung Galaxy S25</b>
              <ol className="tside__rec">
                <li><i />Clip captured<em>0:14</em></li>
                <li><i />Overlay on screen<em>Correct</em></li>
                <li><i />Brand mentioned<em>Yes</em></li>
                <li><i />Rated<em>No risk</em></li>
              </ol>
            </div>
            <div className="tside__box">
              <div className="tside__k">Risk around ad plays, by channel</div>
              <div className="tside__rows">
                {CHANNELS.map((c, n) => (
                  <div key={c.name} className={`tside__row${n === 3 ? " drift" : ""}`} style={{ "--n": n } as React.CSSProperties}>
                    <span>{c.name}</span>
                    <span className="bar">{c.split.map((v, i) => v > 0 && <i key={i} className={`b${i}`} style={{ width: `${v}%` }} />)}</span>
                    <span className="st">{n === 3 ? <><em className="on">Ads on</em><em className="off">Removed</em></> : <em className="on">Ads on</em>}</span>
                  </div>
                ))}
              </div>
              <p className="tside__ex">Channel D drifted into medium and high risk, mostly swearing, and was taken out mid-flight. Example channels.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
