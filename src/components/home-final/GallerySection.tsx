import React from "react";
import { A, Arrow } from "./FinalChrome";
import { NearImg, PosterVideo } from "./lazyMedia";

/* Campaigns as a masonry wall (after the creatives wall on epiminds.com):
   real frames and short recap loops from the streams, each opening its case.
   Numbers are the headline results on each case page. */

type Tile = { to: string; b: string; n?: string; w: number; img?: string; vid?: string; tool?: true };

/* Four columns of three. w is each tile's share of its column's height, so the
   columns stagger but all end on the same line. On phones: two columns. */
const COLS: Tile[][] = [
  [
    { to: "/case-study/samsung", b: "Samsung", n: "800K+ views", w: 1.3, img: "/lovable-uploads/home-case-samsung.webp" },
    { to: "/case-study/samsung-fold7", b: "Samsung Z Fold7", w: 0.8, vid: "/home/gal-fold7" },
    { to: "/case-study/saily", b: "Saily", n: "102K+ views", w: 0.95, img: "/lovable-uploads/home-case-saily.webp" },
  ],
  [
    { to: "/case-study/nki", b: "NKI", w: 1.25, vid: "/home/gal-nki" },
    { to: "/case-study/shure", b: "Shure", n: "182K+ views", w: 0.85, img: "/lovable-uploads/home-case-shure.webp" },
    { to: "/twitch-sponsorship-checker", b: "Sponsorship checker", w: 0.9, tool: true },
  ],
  [
    { to: "/case-study/komplett", b: "Komplett", n: "151K+ views", w: 0.9, img: "/lovable-uploads/home-case-komplett.webp" },
    { to: "/case-study/glorious", b: "Glorious", n: "137K+ views", w: 1.2, vid: "/videos/home-recap-glorious" },
    { to: "/case-study/gokstad", b: "Gokstad Akademiet", w: 0.9, vid: "/home/gal-gokstad" },
  ],
  [
    { to: "/case-study/kristiania", b: "Høyskolen Kristiania", w: 0.85, vid: "/home/gal-kristiania" },
    { to: "/case-study/samsung", b: "Samsung Galaxy S25", n: "On stream", w: 1.15, vid: "/home/samsung-s25-stream-a" },
    { to: "/case-study/kristiania", b: "Høyskolen Kristiania", n: "599K+ views", w: 1.0, img: "/lovable-uploads/home-case-kristiania.webp" },
  ],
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
      <h2><b>Campaigns</b> <span>that ran.</span></h2>
      <div>
        <p>Real overlays on real streams. Open any of them for the numbers, the streamers and the full recap film.</p>
        <A className="qlink" href="/case-studies">All case studies <Arrow /></A>
      </div>
    </header>
    <div className="gal__wall">
      {COLS.map((col, c) => (
        <div className="gal__col" key={c}>
          {col.map((t, i) =>
            t.tool ? (
              /* The free sponsor checker: its launch film, with its own controls. */
              <div className="gal__t gal__t--tool" id="sponsor-checker" key={i} style={{ "--w": t.w } as React.CSSProperties}>
                <PosterVideo controls playsInline preload="none" poster="/videos/sponsor-checker-poster.webp">
                  <source src="/videos/sponsor-checker.mp4" type="video/mp4" />
                </PosterVideo>
                <span className="gal__tags">
                  <b>{t.b}</b>
                  <A href={t.to}>Free tool, try it <Arrow /></A>
                </span>
              </div>
            ) : (
              <A className="gal__t" href={t.to} key={i} style={{ "--w": t.w } as React.CSSProperties}>
                <Media t={t} />
                <span className="gal__tags">
                  <b>{t.b}</b>
                  <em>{t.n ?? "Recap film"}</em>
                </span>
              </A>
            ),
          )}
        </div>
      ))}
    </div>
  </section>
);
