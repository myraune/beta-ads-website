import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Loader2, Search } from "lucide-react";
import { SEO } from "@/components/SEO";
import { W, kicker, h2, BOOKING_URL, Faq, faqLd } from "@/components/working/shared";
import { LIVE_DEALS, SNAPSHOT_DATE } from "@/data/liveDeals";
import { ExplorerPlans } from "@/components/working/ExplorerPlans";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { UnlockForm, readToken, clearToken } from "@/components/LeadUnlock";

/* Twitch sponsorship checker. Search a channel, then /api/creator-sponsors reads the
   current title, bio and last 100 VOD titles and Claude says which brands sponsor
   the creator, with the titles as proof. Searching is free. The creator's business email
   (from the bio, About panels and bot commands) shows after a free sign-up: name, work email,
   company, see components/LeadUnlock.tsx. The frames and cards below the search are
   real streams that ran a brand !command on 21 October 2026 (src/data/liveDeals.ts). */

type Hit = { login: string; name: string; avatar: string; live: boolean; game: string; language: string };
type Evidence = { text: string; date: string; url: string; source: "live" | "vod" | "bio" | "command" | "panel"; image?: string };
type Sponsor = {
  brand: string; category: string; domain?: string; kind: "sponsor" | "affiliate" | "own_brand" | "unclear";
  confidence: "high" | "medium" | "low"; note: string; firstSeen: string; lastSeen: string; streams: number; evidence: Evidence[];
};
type Result = {
  creator: { login: string; name: string; avatar: string; language: string | null; game: string | null; followers: number | null;
    live: { viewers: number; title: string; game: string } | null; vodCount: number; commandCount?: number; panelCount?: number; since: string | null };
  sponsors: Sponsor[]; not_sponsors: { token: string; reason: string }[]; summary: string; scannedLines: number;
};

/* Sponsorships shown before the sign-up. The rest of the list and the business email
   unlock with the same free sign-up as the creative library. */
const FREE_SPONSORS = 3;

const FAQS = [
  { q: "How do I see who sponsors a Twitch streamer?", a: "Type the streamer's name in the search above and pick the channel. The checker lists every brand they work with, with the first and last date it was seen, the number of streams and the exact stream titles, linked to the VOD." },
  { q: "Where does the sponsor data come from?", a: "From the channel itself: stream titles, the bio, the last 100 VODs and the chat bot commands. Every brand on the result comes with the title or command that proves it." },
  { q: "Is the Twitch sponsor checker free?", a: `Yes. Searching any Twitch channel is free and needs no sign-up. The first ${FREE_SPONSORS} sponsorships show right away. To see the full list and the creator's business email, leave your name, work email and company once.` },
  { q: "How much does a streamer sponsorship cost?", a: "There is no public rate card. A direct deal is a flat fee you agree with the streamer, priced by how many people watch at the same time and how well the channel fits your brand. A managed Nordic campaign with Beta Ads runs at a blended effective CPM of roughly 100 to 300 NOK per 1,000 verified impressions." },
  { q: "How do streamer sponsorships usually work?", a: "Most run on stream: a brand !command in the title that posts a link in chat, a logo or overlay, a #ad or partner tag, and often an affiliate code. Some are one stream, others run for weeks. The checker shows when each deal started and how many streams it ran on." },
  { q: "How is this different from a list of brand keywords?", a: "A keyword list counts every !command as a brand, like !prime or a champion guide. The checker reads each one in context, sorts real deals from the rest and says why something is not a deal." },
  { q: "Can I find a streamer's business email?", a: "Often, yes. The checker looks for an email in the Twitch bio, the About panels and the bot commands, and shows how many it found. The addresses are shown after a free sign-up." },
];


/* Same client logos as the homepage strip. */
const LOGOS: [string, string, number][] = [
  ["samsung", "Samsung", 16], ["logitech", "Logitech", 28], ["komplett", "Komplett", 22], ["steelseries", "SteelSeries", 18],
  ["shure", "Shure", 20], ["glorious", "Glorious", 19], ["foodora", "foodora", 21], ["saily", "Saily", 26],
];

/* Real calls from the checker on 21 October 2026, one per kind of result. */
const KINDS = [
  { tab: "Sponsors", title: "Paid deals, dated.", body: "A brand-named !command, #ad or a partner tag, tied to the streams it ran on. You see when it started and if it is still running.",
    login: "astabush", who: "AstaBush", rows: [["HelloFresh", "!Hellofresh in every title, 6 to 22 Oct", "12 streams"], ["Helix", "!Helix with #HelixPartner, 28 Aug", "1 stream"], ["Alienware", "Cozy rainy Monday with !Alienware, 7 Sep", "1 stream"]] },
  { tab: "Campaign starts", title: "Catch a deal the week it starts.", body: "No brand in the earlier titles, then a command and #ad. That is a new campaign, and a brand that just started buying streams.",
    login: "artosis", who: "Artosis", rows: [["HelloFresh", "!HelloFresh #ad, first seen 21 Oct", "New"], ["Before that", "No brand in titles back to 22 Aug", "Clean"]] },
  { tab: "Own brands", title: "The creator's own shop is not a sponsor.", body: "Coaching courses, merch and second channels look like deals to a keyword list. They are counted apart.",
    login: "agurin", who: "agurin", rows: [["SteelSeries", "!steelseries NEW, 25 Sep to 22 Oct", "28 streams"], ["!course", "The creator's own coaching course", "Own brand"]] },
  { tab: "Noise", title: "Chat commands, thrown out.", body: "Every channel has a dozen !commands. We read each one in context and say why it is not a deal.",
    login: "agurin", who: "agurin", rows: [["!khazix", "League of Legends champion guide", "Not a deal"], ["!borders", "Overlay command, no brand", "Not a deal"], ["!prime", "Prime Gaming sub reminder", "Not a deal"]] },
];

const TOOLKIT = [
  { t: "Streamer Explorer", d: "39,000+ streamers on Twitch, YouTube and Kick. Filter by country, language, category, audience and brand safety.", to: "/streamer-explorer",
    rows: [["Platform", "Twitch, YouTube, Kick"], ["Country and language", "Every market"], ["Brand safety score", "Per streamer"]] },
  { t: "AI streamer search", d: "Describe the streamers you need or paste a brief, and get the list back. 5 Beta Credits a run.", to: "/streamer-explorer#plans",
    rows: [["Brief", "Norwegian FPS streamers, 18 to 24"], ["Result", "A shortlist you can save"], ["Cost", "5 credits"]] },
  { t: "Streamer lists", d: "Save shortlists per market or client, share them with your team and turn them into a campaign.", to: "/streamer-explorer",
    rows: [["Growth", "10 lists, 2,500 each"], ["Scale", "Unlimited lists"], ["Export", "CSV"]] },
  { t: "Brand safety vetting", d: "Check what a streamer says on stream before your brand sits next to them.", to: "/brand-safety",
    rows: [["Growth", "500 vetted a month"], ["Scale", "2,000 vetted a month"], ["Enterprise", "Unlimited"]] },
];

/* The Nordic study: the biggest live channels per country, checked once and stored
   in public/checker/nordic-top.json, so opening one costs no API call. */
type TopRow = { login: string; name: string; avatar: string; followers: number; result: Result };
type TopCountry = { code: "se" | "no" | "dk" | "fi"; label: string; rows: TopRow[] };
type TopData = { checkedAt: string; countries: TopCountry[] };
const COUNTRIES: { code: TopCountry["code"]; label: string }[] = [
  { code: "se", label: "Sweden" }, { code: "no", label: "Norway" }, { code: "dk", label: "Denmark" }, { code: "fi", label: "Finland" },
];
const COUNTRY_HASH = (code: string) => `top-${COUNTRIES.find(c => c.code === code)!.label.toLowerCase()}`;

const EXAMPLES = ["AstaBush", "agurin", "Artosis", "Mr_Mammal", "DansGaming"];
const KIND: Record<Sponsor["kind"], string> = { sponsor: "Sponsor", affiliate: "Affiliate code", own_brand: "Own brand", unclear: "Unclear" };
const STEPS = ["Reading the channel and bio", "Reading the last 100 VOD titles and chat bot commands", "Checking each brand mention"];

const fmt = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const num = (n: number) => n.toLocaleString("en-US");
const frame = (login: string) => `/checker/${login}.webp`;
const avatar = (login: string) => `/checker/av-${login}.webp`;

/* The curved strip of stream frames under the search, like a smile: the middle
   sits lowest, the ends rise, tilt outwards and fade. The curve stays inside the box
   (no corner above the top, even tilted at the far ends) so wide screens never show a frame cut off. It rolls endlessly to the
   left: each frame's slot slides along the curve and wraps at the far end, where
   it is fully faded, so the loop has no seam. Under reduced motion it keeps rolling, at a third of the speed. */
const ARC = LIVE_DEALS.slice(0, 19);
const ARC_SPEED = 0.35; // slots per second
const ARC_SPEED_REDUCED = 0.12;
const placeFrame = (el: HTMLDivElement, o: number, mid: number) => {
  const a = Math.abs(o);
  const fade = Math.max(0, 1 - a / (mid + 1.5));
  const edge = Math.min(1, Math.max(0, (mid + 0.5 - a) / 2)); // 0 at the wrap point, +/-(mid + 0.5)
  el.style.transform = `translate(calc(${o * 128}px - 50%), ${146 - a ** 1.8 * 2.2}px) rotate(${o * 2.4}deg)`;
  el.style.opacity = String((0.35 + fade * 0.65) * edge);
};
const FrameArc: React.FC = () => {
  const mid = (ARC.length - 1) / 2;
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const n = ARC.length;
    const draw = (shift: number) =>
      refs.current.forEach((el, i) => el && placeFrame(el, ((((i - mid - shift + n / 2) % n) + n) % n) - n / 2, mid));
    const speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? ARC_SPEED_REDUCED : ARC_SPEED;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => { draw(((now - start) / 1000) * speed); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mid]);
  return (
    <div className="relative h-[230px] md:h-[300px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" aria-hidden="true">
      <div className="absolute left-1/2 top-0 w-0">
        {ARC.map((d, i) => (
          <div key={d.login} ref={el => { refs.current[i] = el; if (el && !el.style.transform) placeFrame(el, i - mid, mid); }}
            className="absolute w-[120px] md:w-[150px] aspect-video rounded-lg overflow-hidden shadow-[0_12px_30px_-12px_rgba(15,16,18,.35)] bg-muted will-change-transform">
            <img src={frame(d.login)} alt="" loading="lazy" className="w-full h-full object-cover" />
            <span className="absolute left-1.5 bottom-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/70 text-white">{d.brand}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SponsorshipChecker: React.FC = () => {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // Streamer profiles link here with ?streamer=login. Only fill in the name: a check
  // is a paid Claude call, so it runs when the visitor presses Check.
  useEffect(() => {
    const login = new URLSearchParams(location.search).get("streamer");
    if (login && /^\w{2,25}$/.test(login)) setQ(login);
  }, []);

  // Channel autocomplete, debounced.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setHits([]); return; }
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/creator-sponsors?q=${encodeURIComponent(term)}`);
        const d = await r.json();
        setHits(d.results ?? []);
      } catch { setHits([]); }
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const t = setInterval(() => setStep(s => Math.min(s + 1, STEPS.length - 1)), 2600);
    return () => clearInterval(t);
  }, [loading]);

  const [top, setTop] = useState<TopData | null>(null);
  const [country, setCountry] = useState<TopCountry["code"]>("se");
  useEffect(() => {
    fetch("/checker/nordic-top.json").then(r => (r.ok ? r.json() : null)).then(setTop).catch(() => {});
    const fromHash = () => {
      const c = COUNTRIES.find(x => location.hash === `#${COUNTRY_HASH(x.code)}`);
      if (c) { setCountry(c.code); document.getElementById("top-streamers")?.scrollIntoView({ block: "start" }); }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  const showTop = (code: TopCountry["code"]) => {
    setCountry(code);
    history.replaceState(null, "", `#${COUNTRY_HASH(code)}`);
    document.getElementById("top-streamers")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const openStored = (r: Result) => {
    setQ(r.creator.name); setError(""); setResult(r);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const [token, setToken] = useState(readToken);
  // The creator whose email someone asked for before signing up.
  const [gateFor, setGateFor] = useState<string | null>(null);

  const check = async (login: string, scroll = false) => {
    const name = login.trim();
    if (!name || loading) return;
    if (scroll) topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setQ(name); setOpen(false); setError(""); setResult(null); setLoading(true);
    try {
      const r = await fetch("/api/creator-sponsors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ login: name }) });
      const d = await r.json();
      if (!r.ok) setError(d.error ?? "The check failed.");
      else setResult(d);
    } catch {
      setError("The check failed. Try again in a minute.");
    } finally {
      setLoading(false);
    }
  };

  const unlocked = (t: string) => { setToken(t); setGateFor(null); };
  // A token the server no longer accepts (expired, secret rotated): ask again.
  const tokenRejected = () => { clearToken(); setToken(""); };

  const [kind, setKind] = useState(0);
  const idle = !loading && !result && !error;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO
        title="Twitch Streamer Sponsorships: Who Sponsors Whom | Beta Ads"
        description="See the sponsorships of any Twitch streamer: every brand deal, dated, with the stream titles that prove it. Plus how streamer sponsorships work and cost."
        canonical="/twitch-sponsorship-checker"
        ogType="website"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Twitch Sponsor Checker",
            url: "https://beta-ads.no/twitch-sponsorship-checker",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Any",
            browserRequirements: "Requires JavaScript",
            description: "Search any Twitch streamer and see which brands sponsor them, with the stream titles and chat commands that prove each deal.",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
            publisher: { "@type": "Organization", name: "Beta Ads", url: "https://beta-ads.no" },
          },
          faqLd(FAQS),
        ]}
      />

      <Dialog open={gateFor !== null} onOpenChange={o => { if (!o) setGateFor(null); }}>
        <DialogContent className="max-w-md rounded-3xl p-8">
          <DialogTitle className="text-2xl font-semibold tracking-tight">See the business email</DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed">
            Free. Leave your name, work email and company to see {gateFor ? <b className="text-foreground font-semibold">{gateFor}</b> : "the creator"}'s contact email, and every other streamer's you check.
          </DialogDescription>
          <div className="mt-2"><UnlockForm id="sc-gate" source="sponsorship-checker" cta="Show email" layout="stack" onUnlocked={unlocked} /></div>
        </DialogContent>
      </Dialog>

      {/* ── HERO: centred search ── */}
      <header ref={topRef} className={`${W} pt-28 md:pt-36 text-center scroll-mt-20`}>
        <h1 className="text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.4rem] font-bold tracking-[-0.035em] max-w-4xl mx-auto m-0">
          Every streamer sponsorship, <span className="text-muted-foreground font-light">searchable.</span>
        </h1>
        <p className="mt-6 max-w-xl mx-auto text-lg text-muted-foreground leading-relaxed">
          Type a Twitch streamer and see every brand that sponsors them, each deal shown with the title or chat command that proves it.
        </p>

        <form className="mt-9 max-w-2xl mx-auto text-left" onSubmit={e => { e.preventDefault(); check(q); }}>
          <div ref={boxRef} className="relative">
            <div className="flex items-center gap-2 rounded-full border border-border bg-card pl-5 pr-1.5 h-14 shadow-[0_1px_2px_rgba(15,16,18,.04),0_16px_32px_-24px_rgba(15,16,18,.2)] focus-within:border-foreground/40 transition-colors">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
              <input
                value={q}
                onChange={e => { setQ(e.target.value); setOpen(true); }}
                onFocus={() => setOpen(true)}
                placeholder="Search a Twitch streamer, e.g. agurin"
                aria-label="Twitch channel"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 shadow-none text-base placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={loading || !q.trim()}
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-40 hover:opacity-90 transition-opacity"
              >
                {loading ? <Loader2 className="loader-spinner w-4 h-4 animate-spin" /> : null}
                Check
              </button>
            </div>

            {open && hits.length > 0 && !loading && (
              <ul className="absolute z-20 left-0 right-0 mt-2 rounded-2xl border border-border bg-card shadow-xl overflow-hidden list-none p-1.5 m-0">
                {hits.map(h => (
                  <li key={h.login}>
                    <button type="button" onClick={() => check(h.login)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted text-left">
                      <img src={h.avatar} alt="" className="w-8 h-8 rounded-full" loading="lazy" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold truncate">{h.name}</span>
                        <span className="block text-xs text-muted-foreground truncate">{h.game || "Twitch"}{h.language ? ` · ${h.language.toUpperCase()}` : ""}</span>
                      </span>
                      {h.live && <span className="inline-flex items-center gap-1.5 text-xs font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-signal" />Live</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>Try</span>
            {EXAMPLES.map(x => (
              <button key={x} type="button" onClick={() => check(x)} disabled={loading}
                className="h-8 px-3 rounded-full border border-border hover:border-foreground/40 text-foreground transition-colors disabled:opacity-40">
                {x}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>Top streamers in</span>
            {COUNTRIES.map(c => (
              <button key={c.code} type="button" onClick={() => showTop(c.code)}
                className="h-8 px-3 rounded-full border border-border hover:border-foreground/40 text-foreground transition-colors">
                {c.label}
              </button>
            ))}
          </div>
        </form>
      </header>

      {/* While a check runs, the arc stays where it was and keeps rolling, and the
          steps sit on top of it, so nothing below the search moves. */}
      {idle || loading ? (
        <div className="relative" aria-live="polite">
          <FrameArc />
          {loading && (
            <div className={`${W} absolute inset-x-0 top-0`}>
              <div className="max-w-xl mx-auto rounded-2xl border border-border bg-background/90 backdrop-blur p-5 shadow-[0_12px_30px_-18px_rgba(15,16,18,.35)]">
                <ol className="m-0 p-0 list-none space-y-3">
                  {STEPS.map((s, i) => (
                    <li key={s} className={`flex items-center gap-3 text-sm ${i <= step ? "text-foreground" : "text-muted-foreground/60"}`}>
                      {i < step ? <span className="w-4 text-center">✓</span> : i === step ? <Loader2 className="loader-spinner w-4 h-4 animate-spin" /> : <span className="w-4" />}
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      ) : (
        <section className={`${W} pt-12 pb-20 min-h-[240px]`} aria-live="polite">
          {error && <p className="max-w-2xl mx-auto rounded-2xl border border-border p-6 text-sm m-0">{error}</p>}
          {result && <ResultView r={result} token={token} onGate={() => setGateFor(result.creator.name)} onUnlocked={unlocked} onTokenRejected={tokenRejected} />}
        </section>
      )}

      {/* ── LIVE DEALS: dark banner ── */}
      <section className={`${W} pt-10 md:pt-16`}>
        <div className="rounded-[28px] bg-[#0E0F12] text-white px-5 py-14 md:px-12 md:py-20">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className={`${h2} text-white`}>47 creators. 20 brands. <span className="text-white/45 font-light">One morning.</span></h2>
            <p className="mt-4 text-white/60 leading-relaxed">
              Live Twitch streams with a brand in the title on {SNAPSHOT_DATE}. Pick one to see the full sponsor history.
            </p>
          </div>
          <div className="mt-10 md:mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {LIVE_DEALS.slice(0, 12).map(d => (
              <button key={d.login} type="button" onClick={() => check(d.login, true)}
                className="group text-left rounded-xl overflow-hidden bg-white/[0.04] hover:bg-white/[0.08] transition-colors">
                <span className="relative block aspect-video overflow-hidden">
                  <img src={frame(d.login)} alt={`${d.name} live on Twitch`} loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 text-[11px] font-semibold px-1.5 h-5 rounded bg-black/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-signal" />{num(d.viewers)}
                  </span>
                  <span className="absolute right-2 bottom-2 text-[11px] font-bold px-2 h-6 inline-flex items-center rounded-full bg-white text-[#0F1012]">{d.brand}</span>
                </span>
                <span className="flex items-center gap-2.5 px-3 py-3">
                  <img src={avatar(d.login)} alt="" loading="lazy" className="w-6 h-6 rounded-full" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold truncate">{d.name}</span>
                    <span className="block text-xs text-white/50 truncate">{d.game}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <TopStreamers data={top} country={country} setCountry={setCountry} open={openStored} />

      {/* ── LOGOS ── */}
      <section className={`${W} py-16 md:py-24 text-center`}>
        <h2 className={`${h2} max-w-3xl mx-auto`}>Built by the team behind <span className="text-muted-foreground font-light">these livestream campaigns.</span></h2>
        <ul className="mt-10 m-0 p-0 list-none flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
          {LOGOS.map(([f, alt, hgt]) => (
            <li key={f}><img src={`/lovable-uploads/logo-${f}.png`} alt={alt} style={{ height: hgt }} className="w-auto brightness-0 opacity-75 dark:invert" loading="lazy" /></li>
          ))}
        </ul>
        <Link to="/case-studies" className="mt-8 inline-block text-sm font-semibold text-muted-foreground hover:text-foreground">See the case studies &rarr;</Link>
      </section>

      {/* ── SEARCH. PROVE. PITCH. ── */}
      <section className={`${W} pt-4 md:pt-6`}>
        <div className="rounded-[28px] bg-[#0E0F12] text-white px-5 py-14 md:px-12 md:py-20">
          <h2 className={`${h2} text-white text-center`}>Search. Prove. <span className="text-white/45 font-light">Pitch.</span></h2>
          <p className="mt-4 text-white/60 text-center">What a brand already bought on stream, before you call them.</p>

          <div className="mt-10 md:mt-12 space-y-3 md:space-y-4">
            <Row n="01" title="Search any streamer" body="Type a name and pick the channel. Live channels show first, with their game and language.">
              <div className="rounded-xl bg-white text-[#0F1012] p-4 shadow-2xl">
                <div className="flex items-center gap-2 h-10 rounded-full border border-[#E8E8E6] px-4 text-sm"><Search className="w-3.5 h-3.5 text-[#6B7079]" />agur<span className="w-px h-4 bg-[#0F1012] animate-pulse" /></div>
                <div className="mt-2 rounded-xl border border-[#E8E8E6] p-1">
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[#F5F5F3]"><img src={avatar("agurin")} alt="" className="w-7 h-7 rounded-full" /><span className="text-sm font-semibold">agurin</span><span className="text-xs text-[#6B7079] truncate">League of Legends · DE</span><span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-signal" />Live</span></div>
                  <div className="px-3 py-2 text-sm text-[#6B7079]">AGurbs</div>
                  <div className="px-3 py-2 text-sm text-[#6B7079]">AgurrrS</div>
                </div>
              </div>
            </Row>
            <Row n="02" title="Proof for every deal" body="Each brand comes with first and last date seen, the number of streams and the exact titles, linked to the VOD." flip>
              <div className="rounded-xl bg-[#16171B] p-4 shadow-2xl ring-1 ring-white/10">
                <div className="flex items-center"><span className="font-bold">SteelSeries</span><span className="ml-auto text-[11px] font-bold px-2 h-6 inline-flex items-center rounded-full bg-white text-[#0F1012]">Sponsor</span></div>
                <div className="mt-3 grid grid-cols-3 gap-3 text-xs"><div><div className="text-white/45">First seen</div><div className="font-semibold">25 Sep 2026</div></div><div><div className="text-white/45">Last seen</div><div className="font-semibold">22 Oct 2026</div></div><div><div className="text-white/45">Streams</div><div className="font-semibold">28</div></div></div>
                <div className="mt-3 border-t border-white/10 text-xs">
                  {["AGURIN DOESN'T SHAVE UNTIL NA RANK 1 | !steelseries NEW !khazix", "NO SHAVE UNTIL NA RANK 1 | !steelseries NEW !khazix !course", "NA RANK 1 TIME| !steelseries NEW !khazix !course !borders"].map(t => (
                    <div key={t} className="py-2 border-b border-white/10 last:border-0 truncate text-white/60">{t}</div>
                  ))}
                </div>
              </div>
            </Row>
            <Row n="03" title="Noise thrown out" body="A keyword list counts !prime and !khazix as brands. We read them in context and tell you why they are not deals.">
              <div className="rounded-xl bg-white text-[#0F1012] p-4 shadow-2xl text-sm space-y-2.5">
                {[["!prime", "Prime Gaming sub reminder"], ["!khazix", "League of Legends champion guide"], ["!course", "The creator's own coaching course"], ["!discord", "Community server"]].map(([k, v]) => (
                  <div key={k} className="flex items-baseline gap-3"><span className="font-semibold w-20 shrink-0">{k}</span><span className="text-[#6B7079] min-w-0 truncate">{v}</span><span className="ml-auto text-xs font-semibold text-[#C8243A] shrink-0">Not a deal</span></div>
                ))}
              </div>
            </Row>
          </div>
        </div>
      </section>

      {/* ── KINDS: tabs ── */}
      <section className={`${W} py-20 md:py-28`}>
        <div className="text-center max-w-2xl mx-auto">
          <h2 className={h2}>Covering what keyword lists <span className="text-muted-foreground font-light">get wrong.</span></h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">A list of brand names counts every !command. The checker reads them the way a person would, and sorts them.</p>
        </div>
        <div role="tablist" className="mt-8 flex flex-wrap justify-center gap-2">
          {KINDS.map((k, i) => (
            <button key={k.tab} role="tab" aria-selected={kind === i} type="button" onClick={() => setKind(i)}
              className={`h-10 px-5 rounded-full text-sm font-semibold transition-colors ${kind === i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {k.tab}
            </button>
          ))}
        </div>
        <div className="mt-10 md:mt-14 grid md:grid-cols-2 gap-8 md:gap-14 items-center">
          <div>
            <h3 className="text-3xl md:text-[2.6rem] leading-[1.06] font-bold tracking-tight m-0">{KINDS[kind].title}</h3>
            <p className="mt-5 mb-0 text-muted-foreground leading-relaxed max-w-md">{KINDS[kind].body}</p>
            <button type="button" onClick={() => check(KINDS[kind].login, true)} className="mt-6 text-sm font-semibold hover:opacity-70">Check {KINDS[kind].who} live &rarr;</button>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 md:p-6 shadow-[0_24px_48px_-28px_rgba(15,16,18,.2)]">
            <div className="flex items-center gap-3">
              <img src={avatar(KINDS[kind].login)} alt="" className="w-8 h-8 rounded-full" />
              <span className="font-semibold">{KINDS[kind].who}</span>
              <span className="ml-auto text-xs text-muted-foreground">Checked 21 Oct 2026</span>
            </div>
            <div className="mt-4 border-t border-border">
              {KINDS[kind].rows.map(([a, b, c]) => (
                <div key={a} className="flex items-baseline gap-4 py-3 border-b border-border last:border-b-0 text-sm">
                  <span className="font-semibold w-28 shrink-0">{a}</span>
                  <span className="text-muted-foreground min-w-0">{b}</span>
                  <span className={`ml-auto shrink-0 text-xs font-semibold ${c === "Not a deal" ? "text-signal" : ""}`}>{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TOOLKIT ── */}
      <section className={`${W} pb-8`}>
        <div className="text-center max-w-2xl mx-auto">
          <h2 className={h2}>Plus the rest <span className="text-muted-foreground font-light">of the platform.</span></h2>
          <p className="mt-4 text-muted-foreground">The checker is the free part. Behind the login: the tools we plan our own campaigns with.</p>
        </div>
        <div className="mt-10 md:mt-12 grid md:grid-cols-2 gap-4 md:gap-5">
          {TOOLKIT.map(t => (
            <Link key={t.t} to={t.to} className="group rounded-[20px] bg-muted/60 p-6 md:p-8 flex flex-col hover:bg-muted transition-colors">
              <span className="text-lg font-bold tracking-tight">{t.t}</span>
              <span className="mt-2 text-[15px] text-muted-foreground leading-relaxed max-w-md">{t.d}</span>
              <span className="mt-6 rounded-xl bg-card p-4 shadow-[0_1px_2px_rgba(15,16,18,.04),0_16px_32px_-24px_rgba(15,16,18,.2)]">
                {t.rows.map(([a, b]) => (
                  <span key={a} className="flex items-baseline justify-between gap-4 py-2 border-b border-border last:border-b-0 text-sm">
                    <span className="text-muted-foreground">{a}</span><span className="font-semibold text-right">{b}</span>
                  </span>
                ))}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Explainer />
      <ExplorerPlans centered />
      <Faq title="Streamer sponsorships, answered." faqs={FAQS} />

      {/* ── CLOSE: dark CTA ── */}
      <section className={`${W} pb-20 md:pb-28`}>
        <div className="rounded-[28px] bg-[#0E0F12] text-white px-6 py-16 md:py-24 text-center">
          <h2 className={`${h2} text-white max-w-3xl mx-auto`}>Stop guessing who sponsors whom. <span className="text-white/45 font-light">Search it.</span></h2>
          <p className="mt-5 max-w-xl mx-auto text-white/60 leading-relaxed">Free, for any Twitch channel. And if you want your brand in these streams, we run the campaign for you.</p>
          <div className="mt-9 max-w-xl mx-auto flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => { topRef.current?.scrollIntoView({ behavior: "smooth" }); }}
              className="flex-1 h-12 rounded-full bg-white text-[#0F1012] text-sm font-semibold hover:opacity-90 transition-opacity">Search a streamer</button>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" data-cta="book"
              className="flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-full border border-white/20 text-sm font-semibold hover:border-white/50 transition-colors">Book a demo <ArrowRight className="w-4 h-4" /></a>
          </div>
        </div>
      </section>
    </div>
  );
};

/* Written for people who search "streamer sponsorships" or "streamer sponsorship rates":
   what a deal looks like on stream, what it costs and how to find one. Every number is one
   the site already states with its source (/twitch-advertising-cost). */
const EXPLAIN = [
  { h: "What a streamer sponsorship looks like", p: "Most deals live on stream, not in a post. The brand gets a !command in the stream title that drops a link in chat, a logo or overlay on screen, and a #ad or partner tag. Many also carry an affiliate code. A deal can be one stream or run for weeks, which is why the checker shows the first and last date and the number of streams.", link: ["/blog/twitch-statistikk-verktoy-2026", "More tools for tracking streamers and campaigns (in Norwegian)"] as const },
  { h: "What streamer sponsorships cost", p: "There is no public rate card for Twitch or Kick. A direct deal is a flat fee you agree with the streamer, priced by how many people watch at the same time and how well the channel fits. A managed Nordic campaign with Beta Ads runs at a blended effective CPM of roughly 100 to 300 NOK per 1,000 verified impressions.", link: ["/twitch-advertising-cost", "Twitch advertising cost, in full"] as const },
  { h: "Finding sponsorship opportunities", p: "For a brand, the fastest shortlist is the streamers your competitors already sponsor: search them here and you see who bought what, and when. For a streamer, the same search shows which brands are buying streams right now. Then you need a way in: the business email, which the checker reads from the bio, the About panels and the chat commands.", link: ["/blog/how-to-brief-streamer-native-ad-integration-2026", "How to brief the streamer once you have found one"] as const },
  { h: "Paid deal, affiliate or own brand", p: "Not every brand in a title is a paid sponsorship. Affiliate codes pay per sale. Merch, coaching courses and second channels belong to the creator. Commands like !prime are platform reminders. The checker labels each one, so a list of brands is not mistaken for a list of deals." },
];

const Explainer: React.FC = () => (
  <section className={`${W} pt-20 md:pt-28`}>
    <div className="text-center max-w-2xl mx-auto">
      <h2 className={h2}>How streamer sponsorships <span className="text-muted-foreground font-light">work.</span></h2>
      <p className="mt-4 text-muted-foreground leading-relaxed">What you see on stream, what it costs and how to find the right deal.</p>
    </div>
    <div className="mt-10 md:mt-12 grid md:grid-cols-2 gap-x-14 gap-y-10 max-w-5xl mx-auto">
      {EXPLAIN.map(x => (
        <div key={x.h}>
          <h3 className="text-xl font-bold tracking-tight m-0">{x.h}</h3>
          <p className="mt-3 mb-0 text-muted-foreground leading-relaxed">{x.p}</p>
          {x.link && <Link to={x.link[0]} className="mt-3 inline-block text-sm font-semibold hover:opacity-70">{x.link[1]} &rarr;</Link>}
        </div>
      ))}
    </div>
  </section>
);

const Row: React.FC<{ n: string; title: string; body: string; flip?: boolean; children: React.ReactNode }> = ({ n, title, body, flip, children }) => (
  <div className="rounded-2xl bg-white/[0.035] p-6 md:p-10 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
    <div className={flip ? "md:order-2" : ""}>
      <div className="text-xs text-white/40 font-semibold">{n}</div>
      <h3 className="mt-3 text-2xl font-bold tracking-tight m-0">{title}</h3>
      <p className="mt-3 mb-0 text-white/60 leading-relaxed max-w-md">{body}</p>
    </div>
    <div className={`min-w-0 ${flip ? "md:order-1" : ""}`}>{children}</div>
  </div>
);

/* The brand's own favicon in high resolution. Unknown domains come back as a 16 px
   globe, so anything that small falls back to the brand's first letter. */
const BrandLogo: React.FC<{ brand: string; domain?: string; small?: boolean }> = ({ brand, domain, small }) => {
  const [ok, setOk] = useState(!!domain);
  return (
    <span title={small ? brand : undefined} className={`${small ? "w-7 h-7 rounded-md" : "w-10 h-10 rounded-lg"} shrink-0 border border-border bg-white grid place-items-center overflow-hidden`}>
      {ok
        ? <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`} alt="" className={small ? "w-5 h-5 object-contain" : "w-7 h-7 object-contain"}
            onError={() => setOk(false)} onLoad={e => e.currentTarget.naturalWidth <= 16 && setOk(false)} />
        : <span className={`${small ? "text-[11px]" : "text-sm"} font-bold text-[#0F1012]`}>{brand.charAt(0)}</span>}
    </span>
  );
};

const range = (a: string, b: string) => {
  if (a === b) return fmt(a);
  const short = a.slice(0, 4) === b.slice(0, 4) ? new Date(a + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : fmt(a);
  return `${short} to ${fmt(b)}`;
};

const TopStreamers: React.FC<{ data: TopData | null; country: TopCountry["code"]; setCountry: (c: TopCountry["code"]) => void; open: (r: Result) => void }> =
  ({ data, country, setCountry, open }) => {
  const rows = data?.countries.find(c => c.code === country)?.rows ?? [];
  return (
    <section id="top-streamers" className={`${W} pt-16 md:pt-24 scroll-mt-20`}>
      <div className="text-center max-w-2xl mx-auto">
        <h2 className={h2}>The biggest Nordic streamers. <span className="text-muted-foreground font-light">Every sponsor.</span></h2>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          Ten of the biggest channels in each country with brand deals on record{data ? `, checked ${fmt(data.checkedAt)}` : ""}. Pick one to see every deal and the proof.
        </p>
      </div>
      <div role="tablist" className="mt-8 flex flex-wrap justify-center gap-2">
        {COUNTRIES.map(c => (
          <button key={c.code} id={COUNTRY_HASH(c.code)} role="tab" aria-selected={country === c.code} type="button" onClick={() => setCountry(c.code)}
            className={`h-9 px-4 rounded-full text-sm font-semibold border transition-colors scroll-mt-28 ${country === c.code ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground/40"}`}>
            {c.label}
          </button>
        ))}
      </div>
      <ol className="mt-8 max-w-3xl mx-auto m-0 p-0 list-none rounded-2xl border border-border divide-y divide-border overflow-hidden">
        {!data && <li className="p-6 text-sm text-muted-foreground text-center">Loading the list…</li>}
        {rows.map((row, i) => {
          const deals = row.result.sponsors.filter(s => s.kind !== "own_brand");
          return (
            <li key={row.login}>
              <button type="button" onClick={() => open(row.result)} className="w-full text-left flex items-center gap-3 md:gap-4 px-4 py-3 hover:bg-muted/50 transition-colors">
                <span className="w-5 shrink-0 text-sm font-semibold text-muted-foreground tabular-nums">{i + 1}</span>
                <img src={row.avatar} alt="" loading="lazy" className="w-9 h-9 rounded-full shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold truncate">{row.name}</span>
                  <span className="block text-xs text-muted-foreground">{num(row.followers)} followers</span>
                </span>
                <span className="hidden sm:flex items-center gap-1">
                  {deals.slice(0, 5).map(s => <BrandLogo key={s.brand} brand={s.brand} domain={s.domain} small />)}
                </span>
                <span className="w-24 shrink-0 text-right text-sm font-semibold">
                  {deals.length === 0 ? <span className="text-muted-foreground font-normal">No deals</span> : `${deals.length} ${deals.length === 1 ? "sponsor" : "sponsors"}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

/* "About panel | (image banner, no text) | link: https://bit.ly/x -> https://brand.com/?ref=y"
   reads as "Image banner linking to brand.com/?ref=y (via bit.ly/x)". */
const bare = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const panelProof = (text: string) => {
  const [, ...parts] = text.split(" | ");
  const linkPart = parts.find(p => p.startsWith("link: "));
  const words = parts.filter(p => p !== linkPart && p !== "(image banner, no text)").join(" · ");
  if (!linkPart) return words;
  const [from, to] = linkPart.slice(6).split(" -> ");
  const target = `${bare(to ?? from).slice(0, 80)}${to ? ` (via ${bare(from)})` : ""}`;
  return words ? `${words} · links to ${target}` : `Image banner linking to ${target}`;
};

const SponsorCard: React.FC<{ s: Sponsor }> = ({ s }) => {
  const panelOnly = s.evidence.every(e => e.source === "panel");
  return (
  <article className="rounded-2xl border border-border bg-card p-4 flex flex-col min-w-0">
    <div className="flex items-center gap-3">
      <BrandLogo brand={s.brand} domain={s.domain} />
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-bold tracking-tight m-0 truncate">{s.brand}</h3>
        <p className="m-0 text-xs text-muted-foreground truncate">{s.category}</p>
      </div>
      <span className="shrink-0 px-2 h-6 inline-flex items-center rounded-full bg-foreground text-background text-[11px] font-semibold">{KIND[s.kind]}</span>
    </div>
    <p className="mt-3 mb-0 text-xs text-muted-foreground">
      {panelOnly
        ? <span className="font-semibold text-foreground">In the About panel on {fmt(s.lastSeen)}</span>
        : <>
            <span className="font-semibold text-foreground">{range(s.firstSeen, s.lastSeen)}</span>
            {" · "}{s.streams > 0 ? `${s.streams} stream${s.streams === 1 ? "" : "s"}` : s.evidence.some(e => e.source === "command") ? "chat bot" : s.evidence.some(e => e.source === "panel") ? "About panel" : "bio"}
          </>}
      {s.confidence !== "high" && ` · ${s.confidence} confidence`}
    </p>
    <p className="mt-2 mb-0 text-sm text-muted-foreground leading-snug line-clamp-3">{s.note}</p>
    <details className="mt-auto pt-3 group/p">
      <summary className="text-xs font-semibold cursor-pointer list-none inline-flex items-center gap-1 hover:text-foreground">
        Proof ({s.evidence.length}) <span className="transition-transform group-open/p:rotate-90">›</span>
      </summary>
      <ul className="mt-2 m-0 p-0 list-none border-t border-border">
        {s.evidence.map(e => (
          <li key={e.url + e.date + e.text} className="border-b border-border last:border-b-0">
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="block py-2 text-xs group">
              <span className="text-muted-foreground">{e.source === "live" ? "Live now" : e.source === "bio" ? "Bio" : e.source === "command" ? "Chat bot" : e.source === "panel" ? `About panel, seen ${fmt(e.date)}` : fmt(e.date)}</span>
              {e.source === "panel" && e.image && <img src={e.image} alt="" loading="lazy" className="mt-1.5 w-full max-w-[320px] rounded-lg border border-border" />}
              <span className="block mt-0.5 text-muted-foreground group-hover:text-foreground line-clamp-2 break-words">{e.source === "panel" ? panelProof(e.text) : e.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  </article>
  );
};

type Contact = { count: number; gate?: boolean; emails?: { email: string; source: "bio" | "panel" | "command" }[] };
const SOURCE_LABEL = { bio: "Twitch bio", panel: "About panel", command: "Chat command" } as const;

/** The creator's business email. The server says how many it found to anyone and sends the
    addresses only with a sign-up token, so nothing sits behind the blur. */
const ContactBox: React.FC<{ login: string; token: string; onGate: () => void; onTokenRejected: () => void }> = ({ login, token, onGate, onTokenRejected }) => {
  const [data, setData] = useState<Contact | null>(null);
  useEffect(() => {
    let live = true;
    setData(null);
    fetch(`/api/creator-sponsors?contact=${encodeURIComponent(login)}`, { headers: token ? { "x-creative-token": token } : {} })
      .then(r => (r.ok ? r.json() : { count: 0 }))
      .then((d: Contact) => { if (!live) return; if (token && d.gate) onTokenRejected(); setData(d); })
      .catch(() => live && setData({ count: 0 }));
    return () => { live = false; };
  }, [login, token]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rounded-2xl border border-border bg-card p-5 md:p-6 text-sm lg:mb-4">
      <div className={`${kicker} mb-3`}>Business email</div>
      {!data ? (
        <p className="m-0 text-muted-foreground inline-flex items-center gap-2"><Loader2 className="w-3.5 h-3.5 animate-spin" />Reading the profile…</p>
      ) : data.count === 0 ? (
        <p className="m-0 text-muted-foreground leading-relaxed">No public email in the bio, the About panels or the chat commands.</p>
      ) : data.emails ? (
        <ul className="m-0 p-0 list-none space-y-3">
          {data.emails.map(e => (
            <li key={e.email} className="min-w-0">
              <a href={`mailto:${e.email}`} className="font-semibold break-all hover:opacity-70">{e.email}</a>
              <span className="block text-xs text-muted-foreground">{SOURCE_LABEL[e.source]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div aria-hidden="true" className="space-y-2 select-none">
            {Array.from({ length: Math.min(data.count, 3) }, (_, i) => (
              <div key={i} className="font-semibold blur-[5px] text-foreground/80">{["business", "contact", "partners"][i]}@channelmail.com</div>
            ))}
          </div>
          <p className="mt-3 mb-4 text-muted-foreground leading-relaxed">{data.count === 1 ? "1 email found" : `${data.count} emails found`} on the profile.</p>
          <button type="button" onClick={onGate} className="w-full h-10 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
            Show email
          </button>
        </>
      )}
    </div>
  );
};

/** The rest of the deals, behind the free sign-up. Only the logos show, blurred. */
const SponsorGate: React.FC<{ name: string; rest: Sponsor[]; onUnlocked: (t: string) => void }> = ({ name, rest, onUnlocked }) => (
  <div className="mt-3 rounded-2xl border border-border bg-muted/40 p-5 md:p-7">
    <div aria-hidden="true" className="flex flex-wrap gap-1.5 blur-[3px] select-none">
      {rest.slice(0, 12).map(s => <BrandLogo key={s.brand} brand={s.brand} domain={s.domain} small />)}
    </div>
    <h3 className="mt-4 text-xl font-bold tracking-tight m-0">
      {rest.length} more {rest.length === 1 ? "brand" : "brands"} on {name}'s channel
    </h3>
    <p className="mt-2 mb-5 text-sm text-muted-foreground leading-relaxed max-w-lg">
      Free. Leave your name, work email and company to see every deal with its proof and the business email, for every streamer you check.
    </p>
    <UnlockForm id="sc-list" source="sponsorship-checker-list" cta="Show all sponsorships" onUnlocked={onUnlocked} />
  </div>
);

const ResultView: React.FC<{ r: Result; token: string; onGate: () => void; onUnlocked: (t: string) => void; onTokenRejected: () => void }> = ({ r, token, onGate, onUnlocked, onTokenRejected }) => {
  const c = r.creator;
  // Without a sign-up, the first few deals show and the rest wait behind the form.
  const locked = !token && r.sponsors.length > FREE_SPONSORS;
  const shown = locked ? r.sponsors.slice(0, FREE_SPONSORS) : r.sponsors;
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-8 items-start text-left">
      <div className="min-w-0">
        <div className="flex items-center gap-4 flex-wrap">
          <img src={c.avatar} alt="" className="w-14 h-14 rounded-full" />
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl font-bold tracking-tight m-0">{c.name}</h2>
              {c.live && <span className="inline-flex items-center gap-1.5 text-xs font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-signal" />Live · {num(c.live.viewers)}</span>}
            </div>
            <p className="m-0 text-sm text-muted-foreground">
              {[c.followers != null ? `${num(c.followers)} followers` : null, c.game, c.language?.toUpperCase()].filter(Boolean).join(" · ")}
            </p>
          </div>
          <a href={`https://twitch.tv/${c.login}`} target="_blank" rel="noopener noreferrer" className="ml-auto text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5">
            twitch.tv/{c.login} <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* On phones the side column lands below every sponsor card, so the email box sits here instead. */}
        <div className="lg:hidden mt-6"><ContactBox login={c.login} token={token} onGate={onGate} onTokenRejected={onTokenRejected} /></div>

        <p className="mt-6 text-base leading-relaxed max-w-2xl">{r.summary}</p>

        {r.sponsors.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-border p-6 text-sm text-muted-foreground m-0">No brand deals in the titles we could read.</p>
        ) : (
          <>
            <div className="mt-8 grid sm:grid-cols-2 gap-3">
              {shown.map(s => <SponsorCard key={s.brand} s={s} />)}
            </div>
            {locked && <SponsorGate name={c.name} rest={r.sponsors.slice(FREE_SPONSORS)} onUnlocked={onUnlocked} />}
          </>
        )}
      </div>

      <div>
      <div className="hidden lg:block"><ContactBox login={c.login} token={token} onGate={onGate} onTokenRejected={onTokenRejected} /></div>
      <aside className="rounded-2xl bg-muted/60 p-5 md:p-6 text-sm">
        <div className={`${kicker} mb-3`}>What we read</div>
        <p className="m-0 text-muted-foreground leading-relaxed">
          {r.scannedLines} different titles from {c.vodCount} VODs{c.since ? ` since ${fmt(c.since)}` : ""}, the live title, the bio{c.panelCount ? `, ${c.panelCount} About panels` : ""}{c.commandCount ? ` and ${c.commandCount} public chat bot commands` : ""}.
          Twitch keeps VODs for a limited time, so older deals may be missing.
        </p>
        {r.not_sponsors.length > 0 && (
          <>
            <div className={`${kicker} mt-6 mb-3`}>Not counted</div>
            <ul className="m-0 p-0 list-none space-y-2">
              {r.not_sponsors.map(n => (
                <li key={n.token} className="leading-snug"><span className="font-semibold">{n.token}</span> <span className="text-muted-foreground">{n.reason}</span></li>
              ))}
            </ul>
          </>
        )}
      </aside>
      </div>
    </div>
  );
};

export default SponsorshipChecker;
