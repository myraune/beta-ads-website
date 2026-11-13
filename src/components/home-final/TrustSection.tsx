import React, { useEffect, useRef } from "react";
import { Corners } from "./panels";

/* Verification and brand safety, side by side. How it works is LIVAD's
   (livadstream.com/brands, read 13 Nov 2026): every placement is clipped,
   matched on an invisible watermark and verified; brand safety runs before
   (category exclusions, creator suitability scoring), during (live
   intervention) and after (placement scoring) a campaign. Beta Ads runs on
   LIVAD's software. Illustrative UI content: the frame is the homepage hero
   stream, creator handles and scores are made up. */

const STEPS: [string, string][] = [
  ["Clip captured", "19:04:12"],
  ["Watermark matched", "99.2%"],
  ["Display verified", "19:04:13"],
];
const SCORES: [string, number][] = [["nordlysplays", 91], ["fjordfrag", 84], ["lategameliv", 58], ["kaoskanalen", 41]];
const THRESHOLD = 70;

export const TrustSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  // Plays once when seen. Prerender (webdriver) keeps the finished state.
  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver || !("IntersectionObserver" in window)) return;
    el.classList.add("armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove("armed", "in"); };
  }, []);

  return (
    <section className="sec trust" id="verification" aria-label="Verification and brand safety" ref={ref}>
      <div className="trust__in">
        <div className="trust__col trust__col--verify dui">
          <h2><b>Every placement</b> <span>verified.</span></h2>
          <p className="trust__sub">Every play is clipped the moment it goes on screen, and an invisible watermark in the ad confirms it ran where it was placed.</p>

          <div className="tv">
            <div className="tv__frame" role="img" aria-label="A captured frame from the Samsung Galaxy S25 campaign with the overlay found and verified.">
              <img src="/home/samsung-s25-stream-loop-1280.webp" alt="" width={1280} height={720} loading="lazy" decoding="async" />
              <span className="tv__live"><i className="live-dot" />Live</span>
              <div className="tv__hit"><Corners /><span className="tv__tag">Watermark matched, 99.2% confidence</span></div>
              <span className="tv__ok">Verified</span>
            </div>
            <div className="tv__row">
            <div className="tv__rec">
              <div className="tv__rh">Verification record</div>
              <b>Samsung Galaxy S25</b>
              <span className="tv__meta">Animated overlay · Twitch</span>
              <ol>
                {STEPS.map(([s, v], i) => (
                  <li key={s} style={{ "--i": i } as React.CSSProperties}><i className="tv__tick" />{s}<em>{v}</em></li>
                ))}
              </ol>
              <div className="tv__total"><span>Verified plays</span><b>1,240 / 1,240</b></div>
            </div>
          <dl className="tv__steps">
            <div><dt>Captured</dt><dd>Each play is clipped as it airs, and the clip is in your report.</dd></div>
            <div><dt>Matched</dt><dd>The watermark is found on the captured frame, in the position it was placed.</dd></div>
            <div><dt>Verified</dt><dd>You pay for plays confirmed on screen. The rest is refunded.</dd></div>
          </dl>
            </div>
          </div>
        </div>

        <div className="trust__col trust__col--safe dui">
          <h2><b>Brand safe</b> <span>before, during and after.</span></h2>
          <p className="trust__sub">Full control over where your brand runs, and a record of everywhere it did.</p>

          <div className="bs">
            <div className="bs__k">Before it runs</div>
            <b>Category exclusions</b>
            <div className="bs__chips">
              <span className="off">Gambling</span><span className="off">News and politics</span><span>Shooters</span><span>Just Chatting</span>
            </div>
          </div>
          <div className="bs">
            <b>Creator suitability score</b>
            <div className="bs__rows">
              {SCORES.map(([h, n], i) => (
                <div key={h} className={n < THRESHOLD ? "below" : undefined} style={{ "--i": i, "--w": `${n}%` } as React.CSSProperties}>
                  <span>{h}</span><i><em /></i><b>{n}</b>
                </div>
              ))}
              <div className="bs__min"><span /><span style={{ "--t": `${THRESHOLD}%` } as React.CSSProperties}><small>Minimum {THRESHOLD}</small></span><span /></div>
            </div>
          </div>
          <div className="bs">
            <div className="bs__k">While it runs</div>
            <b>Live intervention</b>
            <p>Scoring keeps running during the campaign. A creator who drops below your threshold comes off the list, and the ads stop on that channel.</p>
          </div>
          <div className="bs">
            <div className="bs__k">After it airs</div>
            <b>Placement scoring</b>
            <ul className="bs__score">
              <li><span>Brand safety</span><em className="ok">No risk</em></li>
              <li><span>Promotion, from the transcript</span><em>Read out</em></li>
              <li><span>Ad detected on screen</span><em className="ok">Yes</em></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
