import React from "react";
import { A, Arrow } from "./FinalChrome";
import { Chapter } from "./Chapter";
import { NearImg, PosterVideo } from "./lazyMedia";

/* Campaigns as one calm grid: four across, every tile the same 16:9 frame
   from the stream (still or short loop), the brand and the result under it.
   Row one is the four biggest results, then the rest, then the recap films
   and the free sponsor checker. Numbers are the headline results on each
   case page. */

type Tile = { to: string; b: string; n: string; img?: string; vid?: string; tool?: true };

const TILES: Tile[] = [
  { to: "/case-study/samsung", b: "Samsung", n: "800K+ views", img: "/lovable-uploads/home-case-samsung.webp" },
  { to: "/case-study/kristiania", b: "Høyskolen Kristiania", n: "599K+ views", img: "/lovable-uploads/home-case-kristiania.webp" },
  { to: "/case-study/shure", b: "Shure", n: "182K+ views", img: "/lovable-uploads/home-case-shure.webp" },
  { to: "/case-study/komplett", b: "Komplett", n: "151K+ views", img: "/lovable-uploads/home-case-komplett.webp" },
  { to: "/case-study/glorious", b: "Glorious", n: "137K+ views", vid: "/videos/home-recap-glorious" },
  { to: "/case-study/saily", b: "Saily", n: "102K+ views", img: "/lovable-uploads/home-case-saily.webp" },
  { to: "/case-study/samsung", b: "Samsung Galaxy S25", n: "On stream", vid: "/home/samsung-s25-stream-a" },
  { to: "/case-study/samsung-fold7", b: "Samsung Z Fold7", n: "Recap film", vid: "/home/gal-fold7" },
  { to: "/case-study/nki", b: "NKI", n: "Recap film", vid: "/home/gal-nki" },
  { to: "/case-study/gokstad", b: "Gokstad Akademiet", n: "Recap film", vid: "/home/gal-gokstad" },
  { to: "/case-study/surfshark-finland", b: "Surfshark Finland", n: "2,833 poll answers", vid: "/videos/home-recap-surfshark-finland" },
  { to: "/twitch-sponsorship-checker", b: "Sponsorship checker", n: "Free tool", tool: true },
];

const Media: React.FC<{ t: Tile }> = ({ t }) =>
  t.vid ? (
    <PosterVideo muted loop playsInline preload="none" poster={`${t.vid}.webp`} aria-hidden="true" tabIndex={-1}>
      <source src={`${t.vid}.mp4`} type="video/mp4" />
    </PosterVideo>
  ) : (
    <NearImg src={t.img!} alt="" width={1280} height={720} />
  );

export const GallerySection: React.FC = () => (
  <section className="gal" id="samsung" aria-label="Case studies">
    <header className="wide-h">
      <div>
        <Chapter n="05" t="Results" />
        <h2><b>Campaigns</b> <span>that ran.</span></h2>
      </div>
      <div>
        <p>Real overlays on real streams. Open any of them for the numbers, the streamers and the full recap film.</p>
        <A className="pbtn" href="/case-studies">All case studies <Arrow /></A>
      </div>
    </header>
    <div className="gal__grid">
      {TILES.map((t, i) =>
        t.tool ? (
          /* The free sponsor checker: its launch film, with its own controls. */
          <div className="gal__t" id="sponsor-checker" key={i}>
            <span className="gal__m">
              <PosterVideo controls playsInline preload="none" poster="/videos/sponsor-checker-poster.webp">
                <source src="/videos/sponsor-checker.mp4" type="video/mp4" />
              </PosterVideo>
            </span>
            <span className="gal__cap"><b>{t.b}</b><A href={t.to}>{t.n}, try it <Arrow /></A></span>
          </div>
        ) : (
          <A className="gal__t" href={t.to} key={i}>
            <span className="gal__m"><Media t={t} /></span>
            <span className="gal__cap"><b>{t.b}</b><em>{t.n}</em></span>
          </A>
        ),
      )}
    </div>
  </section>
);
