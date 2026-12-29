import React from "react";
import { Link } from "react-router-dom";
import "@/components/home-final/home-final.css";
import { W, kicker as kickerCls } from "@/components/working/shared";

/* Hero for the SEO landing pages (Twitch, Kick, YouTube, cost and agency pages).
   Same layout as the Platform feature pages (FeaturePage.tsx): breadcrumb, small
   kicker, large headline left with the buttons on the right, a real product
   panel underneath and the page's own figures in one strip. Each page passes
   only its own copy; claims stay with the page that makes them. */

type Btn = { label: string; to: string };
type Stat = { value: string; label: string };

const btn = "inline-flex items-center h-11 px-6 rounded-full text-sm font-semibold transition";

export const SeoHero: React.FC<{
  crumb: string;
  kicker: React.ReactNode;
  title: React.ReactNode;
  lead: React.ReactNode;
  primary: Btn;
  secondary?: Btn;
  visual: React.ReactNode;
  caption?: string;
  stats?: Stat[];
  homeLabel?: string;
}> = ({ crumb, kicker, title, lead, primary, secondary, visual, caption, stats, homeLabel = "Home" }) => (
  <section>
    <header className={`${W} pt-28 md:pt-36 pb-12 md:pb-16`}>
      <nav aria-label="Breadcrumb" className="mb-6 text-[13px] text-muted-foreground">
        <ol className="m-0 p-0 list-none flex items-center gap-2">
          <li><Link to="/" className="hover:text-foreground transition-colors">{homeLabel}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">{crumb}</li>
        </ol>
      </nav>
      <div className={`${kickerCls} mb-5`}>{kicker}</div>
      <div className="grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-16 items-end">
        <div>
          <h1 className="text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.2rem] font-bold tracking-[-0.03em] max-w-4xl m-0">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">{lead}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:pb-2">
          <Link to={primary.to} className={`${btn} bg-primary text-primary-foreground hover:opacity-90`}>{primary.label}</Link>
          {secondary && (
            <Link to={secondary.to} className={`${btn} border border-border text-foreground hover:border-foreground/40`}>{secondary.label}</Link>
          )}
        </div>
      </div>
    </header>

    <div className={`${W} pb-20 md:pb-28`}>
      <figure className="m-0 hero-peek">
        {visual}
        {caption && <figcaption className="mt-3 text-xs text-muted-foreground">{caption}</figcaption>}
      </figure>
      {stats && stats.length > 0 && (
        <dl className="m-0 mt-8 grid grid-cols-2 md:grid-cols-4 gap-px border border-border rounded-2xl overflow-hidden bg-border">
          {stats.map((s) => (
            <div key={s.label} className="bg-card px-6 py-5 flex flex-col-reverse">
              <dt className="mt-1 text-[13px] text-muted-foreground leading-snug">{s.label}</dt>
              <dd className="m-0 text-2xl md:text-[1.7rem] font-bold text-foreground tracking-tight tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  </section>
);
