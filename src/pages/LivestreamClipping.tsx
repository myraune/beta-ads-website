import React, { useLayoutEffect, useRef, useState } from "react";
import { SEO } from "@/components/SEO";
import { faqLd } from "@/components/working/shared";
import { A, Arrow } from "@/components/home-final/FinalChrome";
import { TikTokMark } from "@/components/home-final/marks";
import "@/components/home-final/home-final.css";
import "@/components/home-final/home-wide.css";
import "./livestream-clipping.css";

/* Livestream + clipping, built from the homepage's own parts (.bf tokens,
   two-tone headings, the red step track, tcards, FAQ and close), with its own
   hero picture so it reads as the same site.
   CONCEPT page. The Battery overlay is our own concept animation; footage is
   Joe Bartolozzi and LosPollosTV (public YouTube VODs) as placeholders.
   Package numbers are the example terms from the Frosta clipping proposal. */

const C = "/lovable-uploads/clipping";
const PLAN = "mailto:sales@beta-ads.no?subject=" + encodeURIComponent("Clipping plan for our next campaign") + "&body=" + encodeURIComponent("Product:\nMarket:\nLaunch date:\n");

/* Platform marks. TikTok is the homepage glyph; Instagram and YouTube Shorts
   are drawn on the same 24 grid in their brand colours. */
const InstaMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mark">
    <defs><linearGradient id="lcIg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75" /><stop offset=".35" stopColor="#FA7E1E" /><stop offset=".6" stopColor="#D62976" /><stop offset="1" stopColor="#4F5BD5" /></linearGradient></defs>
    <rect width="24" height="24" rx="6.5" fill="url(#lcIg)" />
    <rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="1.8" />
    <circle cx="16.3" cy="7.7" r="1" fill="#fff" />
  </svg>
);
const ShortsMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mark">
    <g fill="#FF0000">
      <rect x="6.5" y="1.2" width="11" height="13" rx="5.5" transform="rotate(-30 12 7.7)" />
      <rect x="6.5" y="9.8" width="11" height="13" rx="5.5" transform="rotate(-30 12 16.3)" />
    </g>
    <path fill="#fff" d="M10 8.6v6.8l5.6-3.4z" />
  </svg>
);
const TikTok = () => <span className="lc-tt"><TikTokMark /></span>;
const MARK: Record<string, React.FC> = { TikTok, "Instagram Reels": InstaMark, "YouTube Shorts": ShortsMark };

/* A vertical clip dressed like a short video feed: caption, account, the
   right-hand action rail and a paid-partnership label. */
const Ic = {
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  chat: <path d="M5 6h14v9H9l-4 3z" />,
  share: <path d="M13 5l7 6-7 6v-4c-5 0-8 1.5-10 5 .5-5 3-9 10-10z" />,
};
const Phone: React.FC<{ n: number; play?: boolean; ui?: { who: string; cap: string; likes: string } }> = ({ n, play = true, ui }) => (
  <div className="lc-phone">
    {play ? (
      <video src={`${C}/wall-${n}.mp4`} poster={`${C}/wall-${n}.webp`} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
    ) : (
      <img src={`${C}/wall-${n}.webp`} alt="" loading="lazy" />
    )}
    {ui && (
      <div className="lc-feedui" aria-hidden="true">
        <ul>
          <li><svg viewBox="0 0 24 24">{Ic.heart}</svg>{ui.likes}</li>
          <li><svg viewBox="0 0 24 24">{Ic.chat}</svg></li>
          <li><svg viewBox="0 0 24 24">{Ic.share}</svg></li>
        </ul>
        <p><b>{ui.who}</b>{ui.cap}<small>Paid partnership</small></p>
      </div>
    )}
  </div>
);

/* Hero picture: one live stream, three clips. The red lines are the same
   track as the homepage engine, here splitting from the stream to the feeds. */
const FEEDS = [
  { n: 2, p: "TikTok", ui: { who: "@streamclips", cap: "his face when he tried it 💀", likes: "48K" } },
  { n: 7, p: "Instagram Reels", ui: { who: "@gamingmoments", cap: "chat was not ready for this", likes: "12K" } },
  { n: 1, p: "YouTube Shorts", ui: { who: "@clipdaily", cap: "rating the new drink 10/10", likes: "9.1K" } },
];

const Flow: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  const stream = useRef<HTMLDivElement>(null);
  const phones = useRef<(HTMLLIElement | null)[]>([]);
  const [paths, setPaths] = useState<{ d: string; x: number; y: number }[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });

  // The track starts at the stream and runs behind the clips, measured from
  // the layout so it stays attached at every width.
  useLayoutEffect(() => {
    const r = root.current, s = stream.current;
    if (!r || !s) return;
    const draw = () => {
      const R = r.getBoundingClientRect(), S = s.getBoundingClientRect();
      const sx = S.right - R.left, sy = S.top - R.top + S.height * 0.5;
      setBox({ w: R.width, h: R.height });
      const els = phones.current.filter(Boolean).map((el) => (el as HTMLElement).querySelector(".lc-phone")!.getBoundingClientRect());
      if (!els.length) return;
      const end = els[els.length - 1].right - R.left;
      // One straight track from the stream, running behind the clips, with a
      // node in front of each clip.
      setPaths([{ d: `M${sx} ${sy} H${end}`, x: 0, y: sy }, ...els.map((P) => ({ d: "", x: P.left - R.left - 7, y: sy }))]);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(r);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="lc-flow" ref={root} role="img" aria-label="Concept: a live stream with an energy drink animation, split into clips on TikTok, Instagram Reels and YouTube Shorts">
      <div className="lc-flow__live">
        <p className="lc-label"><span className="live-dot" />Live on Twitch</p>
        <div className="lc-stream" ref={stream}>
          <video src={`${C}/stream-battery.mp4`} poster={`${C}/stream-battery.webp`} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
          <span className="lc-concept">Concept</span>
        </div>
        <div className="lc-chat" aria-hidden="true">
          <ol>
            <li><b>kva3w</b>W drink</li>
            <li className="ask"><b>queendr82</b><code>!taste</code></li>
            <li className="answer"><b>beta ads</b>Battery, from 0 to 100. In stores now.</li>
          </ol>
        </div>
      </div>
      <div className="lc-flow__feed">
        <p className="lc-label">In the feed</p>
        <ol>
          {FEEDS.map((f, i) => (
            <li key={f.p} ref={(el) => { phones.current[i] = el; }}>
              <Phone n={f.n} ui={f.ui} />
              <em>{React.createElement(MARK[f.p])}{f.p}</em>
            </li>
          ))}
        </ol>
      </div>
      {box.w > 0 && (
        <svg className="lc-flow__lines" width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
          {paths[0] && (
            <>
              <path className="base" d={paths[0].d} />
              <path className="pulse" d={paths[0].d} pathLength={100} />
            </>
          )}
          {paths.slice(1).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={4.5} />)}
        </svg>
      )}
    </div>
  );
};

const STEPS = [
  { t: "Send the product", d: "We ship your product to 20+ streamers in your market, and your animation runs on every stream.", v: (
    <div className="lc-card lc-card--img">
      <video src={`${C}/stream-battery.mp4`} poster={`${C}/stream-battery.webp`} autoPlay muted loop playsInline preload="none" aria-hidden="true" />
      <span className="lc-count"><b>20+</b> streams</span>
    </div>
  ) },
  { t: "Tested live", d: "Each streamer opens it on stream and reacts for real, while chat joins in and types your command.", v: (
    <div className="lc-card lc-card--img">
      <img src={`${C}/taste-react.webp`} alt="" loading="lazy" />
      <ol className="lc-mini" aria-hidden="true"><li><b>erraa</b>his FACE</li><li><b>kva3w</b>W drink</li><li className="ask"><b>queendr82</b><code>!taste</code></li></ol>
    </div>
  ) },
  { t: "Clipped", d: "We cut the best moments from every stream into vertical clips, ready to post.", v: (
    <div className="lc-card lc-card--img lc-card--cut">
      <img src={`${C}/taste-react.webp`} alt="" loading="lazy" />
      <span className="lc-crop" aria-hidden="true"><i>9:16</i></span>
    </div>
  ) },
  { t: "Thousands of clips", d: "Clip creators post them across TikTok, Instagram Reels and YouTube Shorts, so far more people see it.", v: (
    <div className="lc-card lc-card--dark lc-card--three">
      {([[3, "TikTok"], [7, "Instagram Reels"], [4, "YouTube Shorts"]] as const).map(([n, p]) => (
        <div key={p} className="lc-p">
          <Phone n={n} play={false} />
          <span className="lc-badge">{React.createElement(MARK[p])}</span>
        </div>
      ))}
    </div>
  ) },
];

const FAQS = [
  { q: "Is clipping a separate campaign?", a: "No. It is added to a livestream campaign. The same streamers, the same product and the same moments, with clips on top." },
  { q: "Who makes the clips?", a: "We cut the moments from the streams, and a network of clip creators posts them on their own TikTok, Instagram and YouTube accounts. They are paid per view, which is why the clip views can be guaranteed." },
  { q: "Do the streamers agree to the clips?", a: "Yes. Clipping is part of the brief every streamer accepts before the campaign, so the rights are clear before anything is posted." },
  { q: "Are the clips marked as advertising?", a: "Yes. Every clip is labelled as paid content, on stream and on the short video platforms." },
  { q: "Can it run for snacks or energy drinks?", a: "Yes, on channels where the streamer has turned on 18+ confirmation, so the campaign stays away from viewers under 18." },
  { q: "What does it cost?", a: "It depends on the number of streamers and views. Tell us the goal and we send a proposal." },
];

const LivestreamClipping: React.FC = () => (
  <div className="bf lc">
    <SEO
      title="Livestream + clipping campaigns | Beta Ads"
      description="Add clipping to your livestream campaign: 20+ streamers test your product live, and the best moments become thousands of clips on TikTok, Reels and Shorts."
      canonical="/livestream-clipping"
      jsonLd={[faqLd(FAQS)]}
    />

    <section className="hero">
      <div className="hero__wash" aria-hidden="true" />
      <div className="hero__copy">
        <h1><b>Your livestream campaign,</b> <span>clipped into thousands.</span></h1>
        <p className="hero__sub">Send your product to 20+ streamers. They test it live, and we turn the best moments into thousands of clips on TikTok, Reels and Shorts.</p>
        <div className="hero__cta">
          <a className="btn" href={PLAN} data-cta="clip-plan">Get a clipping plan</a>
          <a className="tlink" href="#how">See how it works <Arrow /></a>
        </div>
      </div>
      <div className="lc-stage">
        <Flow />
      </div>
    </section>

    <section className="lc-sec" id="how">
      <header className="wide-h">
        <div><h2><b>Clipping on top</b><span>of your livestream campaign.</span></h2></div>
        <div>
          <p>The streams create the moment. The clips carry it to people who never watched, and keep the hype going after the streams end.</p>
          <A className="qlink" href="/creative-library">See the stream formats <Arrow /></A>
        </div>
      </header>
      <ol className="lc-steps">
        {STEPS.map((s, i) => (
          <li key={s.t} style={{ "--i": i } as React.CSSProperties}>
            {s.v}
            <span className="lc-track"><span className="lc-dot">{i + 1}</span></span>
            <b>{s.t}</b>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
    </section>

    <section className="sec" aria-label="What you get">
      <div className="sec__h">
        <h2><b>Guaranteed views</b> <span>on both sides.</span></h2>
      </div>
      <dl className="lc-pack" aria-label="Example campaign">
        <div><dt>Streamers testing it live</dt><dd>20+</dd></div>
        <div><dt>Guaranteed views on Twitch</dt><dd>100 000</dd></div>
        <div><dt>Guaranteed views on clips</dt><dd>500 000</dd></div>
        <p>Example campaign. Every plan is sized to your budget and market.</p>
      </dl>
      <div className="tcards tcards--2">
        <div className="tcard tcard--static">
          <b>On stream</b>
          <span>The animation runs on Twitch with a guaranteed number of views, checked on every stream. Chat mentions and clicks are in the report.</span>
          <A className="qlink" href="/reporting">What the report shows <Arrow /></A>
        </div>
        <div className="tcard tcard--static">
          <b>In the feed</b>
          <span>The clips have their own guaranteed views on TikTok, Reels and Shorts. If one takes off, the extra reach is yours at no extra cost.</span>
          <A className="qlink" href="/pricing">How pricing works <Arrow /></A>
        </div>
      </div>
    </section>

    <section className="faq" aria-label="Questions">
      <h2><b>Questions</b> <span>brands ask</span></h2>
      <div className="faq__list">
        {FAQS.map((f, i) => (
          <details key={f.q} open={i === 0}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>

    <section className="close">
      <div className="close__in">
        <h2><b>Add clips to</b> <span>your next campaign.</span></h2>
        <p>Tell us the product and the market. We pick the streamers and plan the clips.</p>
        <div className="hero__cta">
          <a className="btn" href={PLAN} data-cta="clip-plan">Get a clipping plan</a>
          <a className="tlink" href="mailto:sales@beta-ads.no" data-cta="email">sales@beta-ads.no</a>
        </div>
      </div>
    </section>

    <p className="lc-note">Concept. The Battery animation is a Beta Ads concept, not a live campaign. The streamers, clip accounts and like counts shown are placeholders and are not part of a Beta Ads campaign.</p>
  </div>
);

export default LivestreamClipping;
