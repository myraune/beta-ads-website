import { Chapter } from "./Chapter";
import React, { useEffect, useRef, useState } from "react";
import { A, Arrow } from "./FinalChrome";
import { useNearViewport } from "./lazyMedia";

/* "Network" section: creators per market on a world map, and what they stream.

   Source: our partner LIVAD's site (livadstream.com, "A network of 75,000
   creators"), read 13 Nov 2026: creators, watch hours and potential views per
   month for 70 markets, and creators per category. Category art is LIVAD's
   (public/home/games, WebP of their /games/*.jpg). The 70 markets add up to 21,499 creators; the rest of
   the 75,000 have no country. The map paths are precomputed with the data in
   public/home/network-map.json (Natural Earth, 110m). */

type Market = [name: string, creators: number, watchHours: string, views: string];
type MapData = { w: number; h: number; markets: Market[]; countries: { d: string; i: number | null }[] };

/* Five steps from few to many creators: solid tones that run from the
   neutral map grey to Beta Ads red (--net-0..4 in network.css, per theme),
   so only the biggest markets are full red and nothing turns muddy. */
const STEPS = [10, 60, 200, 700, 1500];
const fill = (n: number) => {
  let k = 0;
  while (k < STEPS.length - 1 && n >= STEPS[k + 1]) k++;
  return `var(--net-${k})`;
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
  ["PEAK", "peak", 1704],
  ["Marvel Rivals", "marvel-rivals", 1680],
  ["Dead by Daylight", "dead-by-daylight", 1676],
  ["Art", "art", 1369],
  ["Overwatch", "overwatch", 1299],
  ["Apex Legends", "apex-legends", 1159],
  ["Mistfall Hunter", "mistfall-hunter", 975],
  ["Music", "music", 961],
  ["Halo: Campaign Evolved", "halo-campaign-evolved", 957],
  ["Call of Duty: Warzone", "call-of-duty-warzone", 928],
  ["MARVEL TOKON: Fighting Souls", "marvel-tokon-fighting-souls", 905],
  ["ROBLOX", "roblox", 902],
  ["World of Warcraft", "world-of-warcraft", 855],
  ["Project Zomboid", "project-zomboid", 837],
  ["Escape from Tarkov", "escape-from-tarkov", 833],
  ["EA Sports FC 26", "ea-sports-fc-26", 828],
  ["Mortal Shell II", "mortal-shell-ii", 808],
  ["FINAL FANTASY XIV ONLINE", "final-fantasy-xiv-online", 785],
  ["Dota 2", "dota-2", 771],
  ["Machine Party", "machine-party", 769],
  ["Retro", "retro", 761],
  ["Waterpark Simulator", "waterpark-simulator", 722],
  ["Beast of Reincarnation", "beast-of-reincarnation", 718],
  ["The Choicer Voicer", "the-choicer-voicer", 709],
  ["DJs", "djs", 706],
  ["PUBG: BATTLEGROUNDS", "pubg-battlegrounds", 677],
  ["Photomaly", "photomaly", 662],
  ["Assassin's Creed Black Flag Resynced", "assassin-s-creed-black-flag-resynced", 642],
  ["Funnel Runners", "funnel-runners", 625],
  ["Battlefield 6", "battlefield-6", 618],
  ["Marbles on Stream", "marbles-on-stream", 589],
  ["ELDEN RING", "elden-ring", 584],
  ["Rocket League", "rocket-league", 583],
  ["Genshin Impact", "genshin-impact", 519],
  ["Phasmophobia", "phasmophobia", 513],
  ["R.E.P.O.", "r-e-p-o", 507],
  ["VRChat", "vrchat", 466],
  ["Rust", "rust", 465],
];

const fmt = (n: number) => n.toLocaleString("en-US");

/* While nobody points at the map it walks through these markets on its own,
   Nordics first (our home markets), then the biggest ones. */
const TOUR = ["Norway", "Sweden", "Denmark", "Finland", "Germany", "United Kingdom", "United States", "Brazil"];

export const NetworkSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref);
  const [map, setMap] = useState<MapData | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [ping, setPing] = useState<[number, number] | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  /** Pages the category row by its visible width. */
  const slide = (dir: 1 | -1) => {
    const row = rowRef.current;
    if (row) row.scrollBy({ left: dir * row.clientWidth * 0.9, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  useEffect(() => {
    if (near && !map) fetch("/home/network-map.json").then((r) => r.json()).then(setMap).catch(() => {});
  }, [near, map]);
  // The tour runs while the map is on screen and nobody has picked a market.
  useEffect(() => {
    const el = ref.current;
    if (!map || pick != null || !el || navigator.webdriver) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(id);
      if (e.isIntersecting) id = window.setInterval(() => setStep((n) => (n + 1) % TOUR.length), 2600);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); window.clearInterval(id); };
  }, [map, pick]);
  const toured = map ? map.markets.findIndex((m) => m[0] === TOUR[step]) : -1;
  const cur = pick ?? (toured >= 0 ? toured : null);
  const shown = map && cur != null ? map.markets[cur] : null;
  // A red ping at the centre of the market in view.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || cur == null) { setPing(null); return; }
    const path = svg.querySelector<SVGPathElement>(`path[data-i="${cur}"]`);
    // One path can hold several shapes (Alaska, Svalbard, French Guiana): the
    // ping goes on the biggest one, not on the centre of them all, which can
    // be out at sea.
    let b: DOMRect | null = null;
    if (path) {
      const tmp = document.createElementNS("http://www.w3.org/2000/svg", "path");
      svg.appendChild(tmp);
      for (const part of (path.getAttribute("d") || "").split(/(?=M)/)) {
        tmp.setAttribute("d", part);
        const r = tmp.getBBox();
        if (!b || r.width * r.height > b.width * b.height) b = r;
      }
      tmp.remove();
    }
    setPing(b ? [b.x + b.width / 2, b.y + b.height / 2] : null);
    // Replay the fade-in of the name and numbers for the new market.
    const side = sideRef.current;
    if (side) { side.classList.remove("swap"); void side.offsetWidth; side.classList.add("swap"); }
  }, [cur, map]);

  return (
    <section className="sec net" id="network" aria-label="Creator network">
      <div className="net__in" ref={ref}>
        <header className="wide-h">
          <div>
            <Chapter n="02" t="Streamers" />
            <h2><b>A network of 75,000 creators</b> <span>across Twitch, YouTube Live, Kick and TikTok.</span></h2>
          </div>
          <div>
            <p className="net__sub">Pick by market, platform, category and language. You approve every name before the campaign goes live.</p>
            <A className="pbtn" href="/streamer-explorer">See it in the platform <Arrow /></A>
          </div>
        </header>
        <div className="net__grid">
          <div className="net__map" onMouseLeave={() => setPick(null)}>
            {map ? (
              <svg ref={svgRef} viewBox={`0 0 ${map.w} ${map.h}`} role="img" aria-label="World map of creators per market. The United States, Brazil, Japan, Germany and Türkiye have the most.">
                {map.countries.map((c, k) => (
                  <path
                    key={k}
                    d={c.d}
                    style={c.i != null ? { fill: fill(map.markets[c.i][1]) } : undefined}
                    data-i={c.i ?? undefined}
                    className={c.i != null ? `mk${cur === c.i ? " on" : ""}` : undefined}
                    onMouseEnter={c.i != null ? () => setPick(c.i) : undefined}
                    onClick={c.i != null ? () => setPick(c.i) : undefined}
                  />
                ))}
                {ping && (
                  <g className="net__ping" key={`${ping[0]},${ping[1]}`} transform={`translate(${ping[0]} ${ping[1]})`} aria-hidden="true">
                    <circle r="14" /><circle r="14" /><circle className="c" r="3.2" />
                  </g>
                )}
              </svg>
            ) : <div className="net__ph" />}
          </div>
          <aside className="net__side" ref={sideRef} aria-live={pick != null ? "polite" : "off"}>
            <div className="net__k">{shown && ["Norway", "Sweden", "Denmark", "Finland"].includes(shown[0]) ? "Home market" : "Market"}</div>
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
          <span className="net__scale">Fewer {STEPS.map((_, k) => <i key={k} style={{ background: `var(--net-${k})` }} />)} More creators</span>
          <span>Hover a market to see the detail.</span>
        </div>

        <div className="net__ch">
          <span><b>What they stream</b> Top 50 categories by creators</span>
          <span className="net__nav">
            <button type="button" aria-label="Previous categories" onClick={() => slide(-1)}><Arrow /></button>
            <button type="button" aria-label="Next categories" onClick={() => slide(1)}><Arrow /></button>
          </span>
        </div>
        <div className="net__cats" ref={rowRef}>
          {CATS.map(([g, slug, n]) => (
            <div className="net__cat" key={slug}>
              <div className="net__img">{near && <img src={`/home/games/${slug}.webp`} alt={g} width={285} height={380} loading="lazy" decoding="async" />}</div>
              <b>{g}</b>
              <span>{fmt(n)} creators</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
