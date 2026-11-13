import React, { useEffect, useRef, useState } from "react";
import { useNearViewport } from "./lazyMedia";

/* "Network" section: the Streamer Explorer total, the four markets campaigns
   ran in, and what our Nordic streamers play.

   Sources (13 Nov 2026):
   - 39,000+: Streamer Explorer total, all countries and platforms (39,445).
   - Profiles per market: the creator profiles on beta-ads.no (src/data
     norskeStreamere / svenskaStreamare / danskeStreamere / suomalaisetStriimaajat).
   - Campaigns per market: the case pages (Samsung, Komplett and Kristiania in
     Norway; Glorious in Norway, Sweden and Finland).
   - Categories: Twitch "last played" for those 57 profiles; the photo is the
     most-followed streamer in the category, the avatars the next two.
   The map paths are precomputed (public/home/nordic-map.json). */

type Market = "NO" | "SE" | "DK" | "FI";
const MARKETS: Record<Market, { name: string; profiles: number; cases: string[] }> = {
  NO: { name: "Norway", profiles: 18, cases: ["Samsung", "Komplett", "Høyskolen Kristiania", "Glorious"] },
  SE: { name: "Sweden", profiles: 13, cases: ["Glorious"] },
  FI: { name: "Finland", profiles: 13, cases: ["Glorious"] },
  DK: { name: "Denmark", profiles: 13, cases: [] },
};

const CATS: [string, number, [string, string][]][] = [
  ["Just Chatting", 13, [["Knut", "/lovable-uploads/creators/knut.png"], ["MarckozHD", "/lovable-uploads/creators/marckozhd.webp"], ["Swebliss", "/lovable-uploads/creators/swebliss.webp"]]],
  ["IRL", 9, [["Jaxstyle", "https://unavatar.io/twitch/jaxstyle"], ["OfficialAndyPyro", "/lovable-uploads/creators/officialandypyro.webp"], ["SondergaardLol", "https://unavatar.io/twitch/sondergaardlol"]]],
  ["Grand Theft Auto V", 7, [["CyrusTWO", "/lovable-uploads/creators/cyrustwo.webp"], ["geppe", "/lovable-uploads/creators/geppe.png"], ["ConnieHeinz", "https://unavatar.io/twitch/connieheinz"]]],
  ["Counter-Strike", 7, [["Anomaly", "/lovable-uploads/creators/anomaly.webp"], ["EmiliaHult", "/lovable-uploads/creators/emiliahult.webp"], ["Aleeksi", "https://unavatar.io/twitch/aleeksi"]]],
  ["World of Warcraft", 4, [["Stian Blipp", "/lovable-uploads/creators/stianblipp.jpg"], ["Markoolio", "/lovable-uploads/creators/markoolio.png"], ["Sötte", "/lovable-uploads/creators/sotte.png"]]],
  ["Fortnite", 3, [["MrSavage", "/lovable-uploads/creators/mrsavage.jpg"], ["Loeya", "/lovable-uploads/creators/loeya.webp"], ["MariusCOW", "/lovable-uploads/creators/mariuscow.webp"]]],
  ["League of Legends", 3, [["Yacine", "/lovable-uploads/creators/yacine.webp"], ["WendelboLoL", "/lovable-uploads/creators/wendelbolol.png"], ["Veigar v2", "/lovable-uploads/creators/veigarv2.png"]]],
];

export const NetworkSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref);
  const [map, setMap] = useState<{ w: number; h: number; map: { m: Market | null; d: string }[] } | null>(null);
  const [pick, setPick] = useState<Market | null>(null);
  useEffect(() => {
    if (near && !map) fetch("/home/nordic-map.json").then((r) => r.json()).then(setMap).catch(() => {});
  }, [near, map]);
  const m = pick ? MARKETS[pick] : null;

  return (
    <section className="sec net" id="network" aria-label="Streamer network">
      <div className="net__in dui" ref={ref}>
        <h2><b>39,000+ streamers</b> <span>in Streamer Explorer.</span></h2>
        <p className="net__sub">Across Twitch, Kick, YouTube and Trovo. Our campaigns run in the Nordics.</p>
        <div className="net__grid">
          <div className="net__map">
            {map ? (
              <svg viewBox={`0 0 ${map.w} ${map.h}`} role="img" aria-label="Map of Northern Europe with Norway, Sweden, Finland and Denmark marked as campaign markets.">
                {map.map.map((c, i) => (
                  <path
                    key={i}
                    d={c.d}
                    className={c.m ? `mk${MARKETS[c.m].cases.length ? " mk--case" : ""}${pick === c.m ? " on" : ""}` : undefined}
                    onMouseEnter={c.m ? () => setPick(c.m) : undefined}
                    onClick={c.m ? () => setPick(c.m) : undefined}
                  />
                ))}
              </svg>
            ) : <div className="net__ph" />}
          </div>
          <aside className="net__side" aria-live="polite">
            <div className="net__k">{m ? "Market" : "Hover a market"}</div>
            <h3>{m ? m.name : "The Nordics"}</h3>
            <p>{m ? `${m.profiles} streamer profiles on beta-ads.no. ${m.cases.length ? "Campaigns that ran here:" : "No published case here yet."}` : "Norway, Sweden, Finland and Denmark. Hover a country to see the campaigns that ran there."}</p>
            {m && m.cases.length > 0 && <ul>{m.cases.map((c) => <li key={c}>{c}</li>)}</ul>}
          </aside>
        </div>
        <div className="net__legend"><span><i />Markets with campaigns</span><span>Hover a market to see the detail.</span></div>

        <div className="net__ch"><b>What they stream</b> Top categories across our Nordic streamer profiles</div>
        <div className="net__cats">
          {CATS.map(([g, n, ps]) => (
            <div className="net__cat" key={g}>
              <div className="net__img">
                {near && <img src={ps[0][1]} alt={ps[0][0]} loading="lazy" decoding="async" />}
                <span className="net__who">{ps[0][0]}</span>
                <span className="net__av">{near && ps.slice(1).map(([nm, im]) => <img key={nm} src={im} alt={nm} title={nm} loading="lazy" />)}</span>
              </div>
              <b>{g}</b>
              <span>{n} streamers · {ps.map((p) => p[0]).join(", ")}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
