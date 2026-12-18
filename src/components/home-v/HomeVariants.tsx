import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { BookDemo, Arrow } from "@/components/home-final/FinalChrome";
import { submitLead } from "@/lib/submitLead";
import "./home-v.css";

/* Homepage candidates A, B and C (/forside/a, /b, /c). Each one is the same page
   from section 2 down; only the hero differs:
     A  full-screen campaign film with 01/02/03 cases (Wieden+Kennedy, Saatchi)
     B  split hero: copy left, live stream right, numbers under (LIVAD, Spotify Ads)
     C  wall of real streams with the line in the middle (Ogilvy)
   Every figure comes from our campaign reports. noindex: review pages only. */

type Variant = "a" | "b" | "c";

const CASES = [
  { brand: "Samsung Galaxy S25 Ultra", stat: "500,131", unit: "completed views", meta: "43 streamers · Norway · 2025", video: "/home/samsung-s25-stream-loop.mp4", poster: "/home/samsung-s25-stream-a.webp", to: "/case-studies" },
  { brand: "Høyskolen Kristiania", stat: "459,237", unit: "completed views", meta: "31 streamers · 2025", video: "/home/gal-kristiania.mp4", poster: "/home/gal-kristiania.webp", to: "/case-studies" },
  { brand: "Komplett", stat: "1,768", unit: "verified clicks", meta: "34 streamers · 1.17 % CTR", video: "/home/komplett-stream.mp4", poster: "/home/komplett-stream.webp", to: "/case-studies" },
  { brand: "Glorious Model O3", stat: "4,342", unit: "brand mentions in chat", meta: "25 streamers · NO, SE, FI", video: "/videos/home-recap-glorious.mp4", poster: "/videos/home-recap-glorious.webp", to: "/case-studies" },
];

const WALL = [
  "/home/samsung-s25-stream-loop.mp4", "/home/gal-fold7.mp4", "/home/gal-kristiania.mp4", "/home/gal-nki.mp4",
  "/home/komplett-stream.mp4", "/home/gal-gokstad.mp4", "/lovable-uploads/clip-rubengks.mp4", "/home/samsung-s25-wall-loop.mp4",
  "/home/gal-nki.mp4", "/home/gal-fold7.mp4", "/home/samsung-s25-stream-loop.mp4", "/home/gal-kristiania.mp4",
];

const LOGOS: [string, string, number][] = [
  ["samsung-96.webp", "Samsung", 16], ["komplett-96.webp", "Komplett", 22], ["logitech-96.webp", "Logitech", 26],
  ["glorious-96.webp", "Glorious", 19], ["shure-96.webp", "Shure", 20], ["steelseries-96.webp", "SteelSeries", 18],
  ["foodora-96.webp", "foodora", 21], ["saily-96.webp", "Saily", 24],
];

const FORMATS = [
  { t: "Animated overlay", d: "Your brand on screen inside the stream, in front of every viewer.", v: "/home/gal-fold7.mp4", p: "/home/gal-fold7.webp" },
  { t: "Virtual product placement", d: "Your product placed in the streamer's room, there for the whole stream.", v: "/home/formats/vpp-coke.mp4", p: "/home/formats/vpp-coke.webp" },
  { t: "Chat command", d: "Viewers type !brand and get your link in chat. Every click is counted.", v: "/home/samsung-s25-stream-loop.mp4", p: "/home/samsung-s25-stream-a.webp" },
  { t: "Poll and trivia", d: "The chat votes and answers. Viewers play with the brand instead of skipping it.", v: "/home/formats/trivia-burgerking.mp4", p: "/home/formats/trivia-burgerking.webp" },
];

const FAQ: [string, string][] = [
  ["What do we pay for?", "Completed views: viewers who were watching while the overlay played. You pay per 1,000, and the report shows every one."],
  ["Which streamers run it?", "Nordic streamers on Twitch, YouTube and Kick, picked for your audience. You see and approve the list before launch."],
  ["How do we know it ran?", "Every overlay is verified on stream and the VODs are saved, so you can watch it after the campaign."],
  ["Do you work through agencies?", "Yes. We run campaigns with WPP Media, Publicis and dentsu, and directly with brands."],
  ["Can we test it first?", "Yes. A short pilot on a smaller budget gives you the full report before you commit to more."],
];

/** Plays muted loops only while on screen. The clips are the content (real
    campaigns), so they play under reduced motion too; only CSS motion stops. */
const useAutoplay = (root: React.RefObject<HTMLElement>) => {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const vids = Array.from(el.querySelectorAll<HTMLVideoElement>("video"));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) { v.muted = true; v.play().catch(() => {}); } else v.pause();
    }), { rootMargin: "100px" });
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, [root]);
};

const Loop: React.FC<{ src: string; poster?: string; className?: string }> = ({ src, poster, className }) => (
  <video className={className} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" />
);

/* ---------- heroes ---------- */

const HeroA: React.FC = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % 3), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="hv-a">
      {CASES.slice(0, 3).map((c, n) => (
        <video key={c.brand} className={`hv-a__film${n === i ? " on" : ""}`} src={c.video} poster={c.poster} muted loop playsInline autoPlay aria-hidden="true" />
      ))}
      <div className="hv-a__shade" />
      <div className="hv-a__copy">
        <p className="hv-kicker">Livestream advertising in the Nordics</p>
        <h1>Your brand, live<br />inside the stream.</h1>
        <div className="hv-cta"><BookDemo className="hv-btn" /><a className="hv-btn hv-btn--ghost" href="#work">See the campaigns</a></div>
      </div>
      <div className="hv-a__cases">
        {CASES.slice(0, 3).map((c, n) => (
          <button key={c.brand} className={n === i ? "on" : ""} onClick={() => setI(n)}>
            <span className="n">0{n + 1}</span>
            <span className="b">{c.brand}</span>
            <span className="s">{c.stat} {c.unit}</span>
            <i style={{ animationDuration: "6s" }} />
          </button>
        ))}
      </div>
    </section>
  );
};

const HeroB: React.FC = () => (
  <section className="hv-b">
    <div className="hv-b__copy">
      <p className="hv-kicker">Twitch · YouTube · Kick</p>
      <h1>Your brand, live inside the stream.</h1>
      <p className="hv-sub">Animated brand formats in Nordic live streams. Picked streamers, verified on stream, paid per 1,000 completed views.</p>
      <div className="hv-cta"><BookDemo className="hv-btn" /><a className="hv-btn hv-btn--ghost" href="#work">See the campaigns</a></div>
      <ul className="hv-b__stats">
        <li><b>3M+</b><span>completed views</span></li>
        <li><b>29</b><span>campaigns</span></li>
        <li><b>19,000+</b><span>hours on stream</span></li>
      </ul>
    </div>
    <div className="hv-b__stage">
      <div className="hv-b__frame">
        <span className="hv-live"><i />LIVE · Samsung Galaxy S25</span>
        <Loop src="/home/samsung-s25-stream-loop.mp4" poster="/home/samsung-s25-stream-a.webp" />
      </div>
      <div className="hv-b__chip hv-b__chip--1"><b>500,131</b> completed views</div>
      <div className="hv-b__chip hv-b__chip--2"><code>!samsung</code> answered in chat</div>
    </div>
  </section>
);

const HeroC: React.FC = () => (
  <section className="hv-c">
    <div className="hv-c__wall" aria-hidden="true">
      {WALL.map((v, n) => <video key={n} src={v} muted loop playsInline autoPlay />)}
    </div>
    <div className="hv-c__shade" />
    <div className="hv-c__copy">
      <p className="hv-kicker">Running on Nordic streams right now</p>
      <h1>Your brand, live<br />inside the stream.</h1>
      <p className="hv-sub">3M+ completed views across 29 campaigns on Twitch, YouTube and Kick.</p>
      <div className="hv-cta hv-cta--c"><BookDemo className="hv-btn" /><a className="hv-btn hv-btn--ghost" href="#work">See the campaigns</a></div>
    </div>
  </section>
);

/* ---------- shared sections ---------- */

const Wires: React.FC = () => (
  <svg className="hv-wires" viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
    {[20, 80, 140].map((y) => <path key={y} className="g" d={`M0 ${y} C 160 ${y}, 200 80, 400 80`} />)}
    {[20, 80, 140].map((y, n) => <path key={`h${y}`} className="h" style={{ animationDelay: `${n * 0.15}s` }} pathLength={1} d={`M0 ${y} C 160 ${y}, 200 80, 400 80`} />)}
  </svg>
);

const DemoForm: React.FC = () => {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) || "");
    setState("sending");
    try {
      await submitLead({
        source: "demo",
        name: get("name"), email: get("email"), company: get("company"),
        budget: get("budget"), type: get("type"),
        message: `Homepage demo request. Budget: ${get("budget")}. ${get("type")}. ${get("message")}`.trim(),
      });
      setState("done");
    } catch (x) {
      setErr((x as Error).message);
      setState("error");
    }
  };
  if (state === "done") return <div className="hv-form hv-form--done"><b>Thanks, we have it.</b><p>We reply by email with times for a 20 minute call.</p></div>;
  return (
    <form className="hv-form" onSubmit={onSubmit}>
      <div className="hv-form__row">
        <label>Name<input name="name" required autoComplete="name" /></label>
        <label>Work email<input name="email" type="email" required autoComplete="email" /></label>
      </div>
      <label>Company<input name="company" autoComplete="organization" /></label>
      <fieldset>
        <legend>We are</legend>
        {["A brand", "An agency"].map((t) => <label key={t} className="pill"><input type="radio" name="type" value={t} required />{t}</label>)}
      </fieldset>
      <fieldset>
        <legend>Budget for a first campaign</legend>
        {["Under 100k NOK", "100–300k NOK", "300k+ NOK", "Not sure yet"].map((t) => <label key={t} className="pill"><input type="radio" name="budget" value={t} required />{t}</label>)}
      </fieldset>
      <label>What do you want to reach? <span>(optional)</span><textarea name="message" rows={2} /></label>
      <button className="hv-btn" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Book a demo"}</button>
      {state === "error" && <p className="hv-form__err">{err}</p>}
      <p className="hv-form__alt">Rather talk now? <a href="mailto:sales@beta-ads.no">sales@beta-ads.no</a></p>
    </form>
  );
};

const VARIANT_NAMES: Record<Variant, string> = { a: "A · Film", b: "B · Split", c: "C · Wall" };

export const HomeVariant: React.FC<{ v: Variant }> = ({ v }) => {
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root);
  return (
    <div className={`hv hv--${v}`} ref={root}>
      <Helmet>
        <title>{`Forside ${VARIANT_NAMES[v]} | Beta Ads`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <nav className="hv-switch" aria-label="Homepage versions">
        {(["a", "b", "c"] as Variant[]).map((k) => (
          <Link key={k} to={`/forside/${k}`} className={k === v ? "on" : ""}>{VARIANT_NAMES[k]}</Link>
        ))}
        <Link to="/">Today</Link>
      </nav>

      {v === "a" ? <HeroA /> : v === "b" ? <HeroB /> : <HeroC />}

      {/* 2 logos + numbers */}
      <section className="hv-logos">
        <ul>{LOGOS.map(([f, alt, h]) => <li key={f}><img src={`/lovable-uploads/logo-${f}`} alt={alt} style={{ height: h }} loading="lazy" /></li>)}</ul>
        <p>Also with the agencies WPP Media, Publicis and dentsu.</p>
        {v !== "b" && (
          <dl className="hv-nums">
            <div><dt>3M+</dt><dd>completed views</dd></div>
            <div><dt>29</dt><dd>campaigns</dd></div>
            <div><dt>19,000+</dt><dd>hours on stream</dd></div>
          </dl>
        )}
      </section>

      {/* 3 campaigns that ran */}
      <section className="hv-sec" id="work">
        <header className="hv-head"><p className="hv-kicker">Campaigns that ran</p><h2>Real streams. Real numbers.</h2></header>
        <div className="hv-cases">
          {CASES.map((c) => (
            <Link key={c.brand} to={c.to} className="hv-case">
              <Loop src={c.video} poster={c.poster} />
              <div className="hv-case__t">
                <b>{c.stat}</b><span>{c.unit}</span>
                <em>{c.brand}</em><small>{c.meta}</small>
              </div>
            </Link>
          ))}
        </div>
        <div className="hv-mid"><BookDemo className="hv-btn" /><Link className="hv-link" to="/case-studies">All case studies <Arrow /></Link></div>
      </section>

      {/* 4 how it works */}
      <section className="hv-sec hv-how">
        <header className="hv-head"><p className="hv-kicker">How it works</p><h2>Three inputs. One campaign. One report.</h2></header>
        <div className="hv-how__grid">
          <ul className="hv-how__in"><li>Your creative</li><li>Your link</li><li>Your market</li></ul>
          <Wires />
          <ol className="hv-how__out">
            <li><b>01</b>We pick the streamers for your audience</li>
            <li><b>02</b>The format runs live, verified on stream</li>
            <li><b>03</b>You get the report: views, clicks, chat</li>
          </ol>
        </div>
      </section>

      {/* 5 formats */}
      <section className="hv-sec">
        <header className="hv-head"><p className="hv-kicker">Formats</p><h2>Inside the stream, not before it.</h2></header>
        <div className="hv-formats">
          {FORMATS.map((f) => (
            <article key={f.t}><Loop src={f.v} poster={f.p} /><h3>{f.t}</h3><p>{f.d}</p></article>
          ))}
        </div>
      </section>

      {/* 6 why us */}
      <section className="hv-sec hv-why">
        <header className="hv-head"><p className="hv-kicker">Why Beta Ads</p><h2>Bought like media. Felt like the stream.</h2></header>
        <div className="hv-why__grid">
          <div><b>Nordic streamers</b><p>Norwegian, Swedish and Finnish creators on Twitch, YouTube and Kick, picked for your target group.</p></div>
          <div><b>Verified, not promised</b><p>Every overlay is checked on stream. The VODs are saved, so you can watch what ran.</p></div>
          <div><b>Brand safe</b><p>You approve the streamer list and the game categories before anything goes live.</p></div>
        </div>
      </section>

      {/* 7 price + pilot */}
      <section className="hv-sec hv-price">
        <div className="hv-price__card">
          <p className="hv-kicker">Pricing</p>
          <h2>Pay for views that played.</h2>
          <p>Managed campaigns from <b>100,000 NOK</b>, priced per 1,000 completed views. The CPM drops as the campaign grows.</p>
        </div>
        <div className="hv-price__card hv-price__card--pilot">
          <p className="hv-kicker">Pilot</p>
          <h2>Test it in two weeks.</h2>
          <p>A short pilot on a smaller budget, with the full report. If it works, we scale it.</p>
          <BookDemo className="hv-btn">Ask about a pilot</BookDemo>
        </div>
      </section>

      {/* 8 demo form + 9 faq */}
      <section className="hv-sec hv-book" id="book">
        <div>
          <p className="hv-kicker">Book a demo</p>
          <h2>20 minutes. Your brand on a real stream.</h2>
          <p className="hv-sub">Tell us who you want to reach. We show you which streamers fit and what a campaign would deliver.</p>
          <dl className="hv-faq">
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </dl>
        </div>
        <DemoForm />
      </section>
    </div>
  );
};
