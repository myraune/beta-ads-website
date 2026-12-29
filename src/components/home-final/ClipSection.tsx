import React, { useRef } from "react";
import { A, Arrow } from "./FinalChrome";
import { InstaMark, ShortsMark, TikTokMark } from "./marks";
import { useNearViewport } from "./lazyMedia";

/* After the formats: what happens after the stream. One stream on the left,
   the red track from the engine running out of it to three vertical clips with
   their platform marks. Leads to /livestream-clipping. Footage is the same
   placeholder set as that page (concept). */
const C = "/lovable-uploads/clipping";
const CLIPS: { n: number; p: string; Mark: React.FC }[] = [
  { n: 3, p: "TikTok", Mark: () => <span className="clipb__tt"><TikTokMark /></span> },
  { n: 7, p: "Reels", Mark: InstaMark },
  { n: 8, p: "Shorts", Mark: ShortsMark },
];

export const ClipSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const near = useNearViewport(ref);
  const v = (src: string, poster: string) =>
    near ? <video src={src} poster={poster} autoPlay muted loop playsInline aria-hidden="true" /> : null;
  return (
    <section className="clipb" ref={ref} aria-label="Livestream and clipping">
      <header className="wide-h">
        <div>
          <p className="chap"><i className="clipb__new">New</i>Clipping</p>
          <h2><b>Then in every feed.</b> <span>Clips on top of the stream.</span></h2>
        </div>
        <div>
          <p>Send your product to 20+ streamers. They test it live, and we turn the best moments into thousands of clips on TikTok, Reels and Shorts.</p>
          <A className="pbtn" href="/livestream-clipping">See how it works <Arrow /></A>
        </div>
      </header>
      <A className="clipb__pic" href="/livestream-clipping" aria-label="Livestream + clipping: see how it works">
        <div className="clipb__stream">
          {v(`${C}/stream-battery.mp4`, `${C}/stream-battery.webp`)}
          <span className="clipb__tag"><i />Live on Twitch</span>
          <span className="clipb__concept">Concept</span>
        </div>
        <span className="clipb__track" aria-hidden="true" />
        <ul className="clipb__clips">
          {CLIPS.map(({ n, p, Mark }) => (
            <li key={p}>
              <div className="clipb__phone">{v(`${C}/wall-${n}.mp4`, `${C}/wall-${n}.webp`)}</div>
              <em><Mark />{p}</em>
            </li>
          ))}
        </ul>
      </A>
    </section>
  );
};
