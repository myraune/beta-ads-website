import React, { useEffect, useRef, useState } from "react";
import { useNearViewport } from "./lazyMedia";

/* "Network" section: creators per market on a world map, and what they stream.

   Source: our partner LIVAD's site (livadstream.com, "A network of 75,000
   creators"), read 13 Nov 2026: creators, watch hours and potential views per
   month for 70 markets, and creators per category. Category art is LIVAD's
   (public/home/games). The 70 markets add up to 21,499 creators; the rest of
   the 75,000 have no country. The map paths are precomputed with the data in
   public/home/network-map.json (Natural Earth, 110m). */

type Market = [name: string, creators: number, watchHours: string, views: string];
type MapData = { w: number; h: number; markets: Market[]; countries: { d: string; i: number | null }[] };

/* Five steps from few to many creators, in Beta Ads red on the dark surface. */
const STEPS = [10, 60, 200, 700, 1500];
const ALPHA = [0.2, 0.36, 0.55, 0.78, 1];
const fill = (n: number) => {
  let k = 0;
  while (k < STEPS.length - 1 && n >= STEPS[k + 1]) k++;
  return `rgba(232,57,74,${ALPHA[k]})`;
};

const CATS: [string, string, number][] = [
  ["Just Chatting", "just-chatting", 16620],
  ["League of Legends", "league-of-legends", 3522],
  ["VALORANT", "valorant", 2988],
  ["Palworld", "palworld", 2704],
  ["Fortnite", "fortnite", 2551],
  ["Counter-Strike", "counter-strike", 2470],
  ["Grand Theft Auto V", "grand-theft-auto-v", 2405],
  ["IRL", "irl", 2301],
  ["Minecraft", "minecraft", 2205],
  ["MECCHA CHAMELEON", "meccha-chameleon", 2096],
  ["Big Walk", "big-walk", 1999],
  ["Shift at Midnight", "shift-at-midnight", 1743],
];

const fmt = (n: number) => n.toLocaleString("en-US");

export const NetworkSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref);
  const [map, setMap] = useState<MapData | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => {
    if (near && !map) fetch("/home/network-map.json").then((r) => r.json()).then(setMap).catch(() => {});
  }, [near, map]);
  // Until someone hovers, show Norway, our home market.
  const shown = map ? map.markets[pick ?? map.markets.findIndex((m) => m[0] === "Norway")] : null;

  return (
    <section className="sec net" id="network" aria-label="Creator network">
      <div className="net__in dui" ref={ref}>
        <h2><b>A network of 75,000 creators</b></h2>
        <p className="net__sub">Broadcasting across Twitch, YouTube Live, Kick and TikTok.</p>
        <div className="net__grid">
          <div className="net__map" onMouseLeave={() => setPick(null)}>
            {map ? (
              <svg viewBox={`0 0 ${map.w} ${map.h}`} role="img" aria-label="World map of creators per market. The United States, Brazil, Japan, Germany and Türkiye have the most.">
                {map.countries.map((c, k) => (
                  <path
                    key={k}
                    d={c.d}
                    style={c.i != null ? { fill: fill(map.markets[c.i][1]) } : undefined}
                    className={c.i != null ? `mk${pick === c.i ? " on" : ""}` : undefined}
                    onMouseEnter={c.i != null ? () => setPick(c.i) : undefined}
                    onClick={c.i != null ? () => setPick(c.i) : undefined}
                  />
                ))}
              </svg>
            ) : <div className="net__ph" />}
          </div>
          <aside className="net__side" aria-live="polite">
            <div className="net__k">{pick == null ? "Our home market" : "Market"}</div>
            <h3>{shown ? shown[0] : "Norway"}</h3>
            {shown && (
              <dl>
                <div><dt>Creators</dt><dd>{fmt(shown[1])}</dd></div>
                <div><dt>Watch hours / mo</dt><dd>{shown[2]}</dd></div>
                <div><dt>Potential views / mo</dt><dd>{shown[3]}</dd></div>
              </dl>
            )}
          </aside>
        </div>
        <div className="net__legend">
          <span className="net__scale">Fewer {ALPHA.map((a) => <i key={a} style={{ background: `rgba(232,57,74,${a})` }} />)} More creators</span>
          <span>Hover a market to see the detail.</span>
        </div>

        <div className="net__ch"><b>What they stream</b> Top categories by creators</div>
        <div className="net__cats">
          {CATS.map(([g, slug, n]) => (
            <div className="net__cat" key={slug}>
              <div className="net__img">{near && <img src={`/home/games/${slug}.jpg`} alt={g} width={285} height={380} loading="lazy" decoding="async" />}</div>
              <b>{g}</b>
              <span>{fmt(n)} creators</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
