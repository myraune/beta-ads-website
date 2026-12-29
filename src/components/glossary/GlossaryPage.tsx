import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";
import { SEO } from "@/components/SEO";
import { SALES_MAIL, W, kicker, h2, GhostBtn, GhostLink, Faq, faqLd } from "@/components/working/shared";
import { CATS, terms, faqs, type GlossaryTerm as Term } from "@/data/ordbok";
import { CATS_EN, termsEn, faqsEn } from "@/data/glossary";

/* Glossary page for /ordbok (Norwegian) and /glossary (English), linked with hreflang. One page, one anchor per term.
   Rules:
     - general terms are explained neutrally, without size or audience claims we can't source;
     - anything about Beta Ads must already be stated elsewhere on the site
       (Pricing, TwitchAnnonseringPris, Norge, TwitchByraNorge, the case studies);
     - links only to routes that exist in App.tsx.
   The annotated frame is the Samsung Galaxy S25 Ultra campaign (/case-study/samsung). */

const UPDATED = "2026-12-20";

export type Lang = "no" | "en";

const slug = (s: string) =>
  s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/* Everything that differs between /ordbok and /glossary. Hotspots are in % of the 16:9 frame. */
const COPY = {
  no: {
    path: "/ordbok",
    other: "/glossary",
    locale: "no" as const,
    inLanguage: "nb-NO",
    sortLocale: "nb",
    title: "Ordbok: livestream-annonsering, Twitch og streamere | Beta Ads",
    description:
      "Ordene du møter når du kjøper reklame på Twitch, YouTube, Kick og TikTok LIVE: CPM, fullført visning, overlay, samtidige seere og VOD, forklart på norsk.",
    setName: "Ordbok for livestream-annonsering",
    home: "Hjem",
    crumb: "Ordbok",
    crumbsLabel: "Brødsmuler",
    kicker: (n: number) => `Ordbok · ${n} ord`,
    h1: ["Ordbok for", "livestream-annonsering"],
    intro: "Ordene du møter når du kjøper reklame på Twitch, YouTube, Kick og TikTok LIVE, forklart kort på norsk.",
    searchLabel: "Søk i ordboken",
    placeholder: "Søk, for eksempel CPM eller overlay",
    clear: "Tøm søket",
    all: "Alle",
    catsLabel: "Kategorier",
    lettersLabel: "Bokstaver",
    shown: (n: number) => `${n} ord vises`,
    none: (q: string) => `Ingen ord passer «${q}». Mangler det et ord? Skriv til `,
    figH: "Ordene i en ekte sending",
    alt: "Samsung Galaxy S25 Ultra-annonse som overlay i en norsk Twitch-sending, med chatten til venstre",
    figNote: "Bilde fra Samsungs kampanje for Galaxy S25 Ultra på norsk Twitch.",
    figLink: "Se hele kundesaken",
    example: "Eksempel: ",
    caseLink: "Kundesaken",
    seeAlso: "Se også",
    readMore: "Les mer",
    faqTitle: "Spørsmål og svar",
    ctaH: "Vil du se hvordan det ser ut i en ekte sending?",
    ctaP: "Fortell oss hva du vil oppnå, så viser vi deg kampanjer fra norske streamere og hva de kostet.",
    ctaBook: "Book en demo",
    ctaPrice: ["/twitch-annonsering-pris", "Se priser"] as const,
    spots: [
      { n: 1, term: "Overlay", x: 15.5, y: 72, label: "Overlay" },
      { n: 2, term: "Chat-kommando", x: 21, y: 47.5, label: "Chat" },
      { n: 3, term: "Streamer", x: 62, y: 33, label: "Streamer" },
      { n: 4, term: "Visningsbevis", x: 27.2, y: 92, label: "Visningsbevis" },
      { n: 5, term: "Fullført visning", x: 88, y: 92, label: "Fullført visning" },
    ],
    cats: CATS as readonly string[],
    terms,
    faqs,
  },
  en: {
    path: "/glossary",
    other: "/ordbok",
    locale: "en" as const,
    inLanguage: "en",
    sortLocale: "en",
    title: "Livestream Advertising Glossary: Twitch and Kick Terms",
    description:
      "The terms you meet when you buy ads on Twitch, YouTube, Kick and TikTok LIVE: CPM, completed view, overlay, concurrent viewers and VOD, in one line each.",
    setName: "Livestream advertising glossary",
    home: "Home",
    crumb: "Glossary",
    crumbsLabel: "Breadcrumb",
    kicker: (n: number) => `Glossary · ${n} terms`,
    h1: ["Livestream advertising", "glossary"],
    intro: "The terms you meet when you buy ads on Twitch, YouTube, Kick and TikTok LIVE, explained in plain English.",
    searchLabel: "Search the glossary",
    placeholder: "Search, for example CPM or overlay",
    clear: "Clear search",
    all: "All",
    catsLabel: "Categories",
    lettersLabel: "Letters",
    shown: (n: number) => `${n} terms shown`,
    none: (q: string) => `No term matches “${q}”. Missing one? Email `,
    figH: "The terms in a real stream",
    alt: "Samsung Galaxy S25 Ultra ad as an overlay in a Norwegian Twitch stream, with chat on the left",
    figNote: "Frame from Samsung's Galaxy S25 Ultra campaign on Norwegian Twitch.",
    figLink: "See the case study",
    example: "Example: ",
    caseLink: "Case study",
    seeAlso: "See also",
    readMore: "Read more",
    faqTitle: "Questions and answers",
    ctaH: "Want to see it in a real stream?",
    ctaP: "Tell us what you want to achieve, and we will show you campaigns from Nordic streamers and what they cost.",
    ctaBook: "Book a demo",
    ctaPrice: ["/pricing", "See pricing"] as const,
    spots: [
      { n: 1, term: "Overlay", x: 15.5, y: 72, label: "Overlay" },
      { n: 2, term: "Chat command", x: 21, y: 47.5, label: "Chat" },
      { n: 3, term: "Streamer", x: 62, y: 33, label: "Streamer" },
      { n: 4, term: "Proof of play", x: 27.2, y: 92, label: "Proof of play" },
      { n: 5, term: "Completed view", x: 88, y: 92, label: "Completed view" },
    ],
    cats: CATS_EN as readonly string[],
    terms: termsEn,
    faqs: faqsEn,
  },
};
type Copy = (typeof COPY)[Lang];

const Chip: React.FC<{ children: React.ReactNode; dot?: boolean }> = ({ children, dot }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[5px] border border-white/[0.12] bg-black/65 px-2 py-[3px] text-[11.5px] font-semibold text-white">
    {dot && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
    {children}
  </span>
);

const StreamFigure: React.FC<{ c: Copy; sorted: Term[] }> = ({ c, sorted }) => (
  <figure className="m-0">
    <div className="dark relative overflow-hidden rounded-[14px] border border-border bg-black">
      <img
        src="/home/samsung-s25-stream-a-1280.webp"
        alt={c.alt}
        width={1280}
        height={720}
        loading="eager"
        className="block w-full h-auto"
      />
      {/* verification frame around the overlay */}
      <div className="pointer-events-none absolute" style={{ left: "4.5%", top: "56%", width: "22.5%", height: "36%" }}>
        {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"].map((c) => (
          <span key={c} className={`absolute h-3 w-3 border-white/80 ${c}`} />
        ))}
      </div>
      <div className="absolute left-3 top-3 md:left-4 md:top-4"><Chip dot>LIVE</Chip></div>
      {/* completed-view bar */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
        <div className="ord-fill h-full bg-signal" />
      </div>
      {c.spots.map((s) => (
        <a
          key={s.n}
          href={`#${slug(s.term)}`}
          className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none before:absolute before:-inset-[10px] before:content-['']"
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
          aria-label={`${s.n}. ${s.term}`}
        >
          <span className="relative flex items-center gap-2">
            <span className="relative flex h-6 w-6 items-center justify-center">
              <span className="ord-ping absolute inset-0 rounded-full bg-white/40" />
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] font-bold text-black ring-2 ring-black/30 transition-transform group-hover:scale-110 group-focus-visible:scale-110">
                {s.n}
              </span>
            </span>
            <span className="hidden md:inline"><Chip>{s.label}</Chip></span>
          </span>
        </a>
      ))}
    </div>
    <figcaption className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-5">
      {c.spots.map((s) => (
        <a key={s.n} href={`#${slug(s.term)}`} className="group flex items-start gap-3 text-[14px] leading-snug">
          <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border text-[11px] font-semibold">{s.n}</span>
          <span>
            <span className="font-semibold group-hover:underline underline-offset-2">{s.term}</span>
            <span className="block text-muted-foreground">
              {sorted.find((t) => t.term === s.term)!.short}
            </span>
          </span>
        </a>
      ))}
    </figcaption>
    <p className="mt-4 mb-0 text-[13px] text-muted-foreground">
      {c.figNote}{" "}
      <Link to="/case-study/samsung" className="underline underline-offset-2 hover:text-foreground">{c.figLink}</Link>
    </p>
  </figure>
);

const TermCard: React.FC<{ t: Term; c: Copy }> = ({ t, c }) => {
  // Phone: the card shows the one-line definition; the rest opens on tap so 69 terms
  // stay scannable. Desktop always shows everything. A term linked by #hash opens.
  const [open, setOpen] = useState(() => typeof window !== "undefined" && window.location.hash === `#${slug(t.term)}`);
  const extra = Boolean(t.more || t.eks || t.rel?.length || t.link);
  const hid = open ? "" : "hidden md:";
  return (
  <div id={slug(t.term)} className="scroll-mt-40 flex flex-col rounded-[12px] border border-border p-5 md:p-6 transition-colors hover:border-foreground/25 target:border-signal">
    <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t.cat}</div>
    <dt className="mt-2 text-xl font-semibold tracking-tight">
      <a href={`#${slug(t.term)}`} className="hover:underline underline-offset-4">{t.term}</a>
      {t.aka && <span className="ml-2 text-[13px] font-normal text-muted-foreground">{t.aka}</span>}
    </dt>
    <dd className="m-0 mt-2 text-[15px] leading-relaxed text-foreground/90">{t.short}</dd>
    {t.more && <dd className={`${hid}block m-0 mt-2 text-[15px] leading-relaxed text-muted-foreground`}>{t.more}</dd>}
    {t.eks && (
      <dd className={`${hid}block m-0 mt-4 border-l-2 border-signal pl-3 text-[14px] leading-relaxed`}>
        <span className="font-semibold">{c.example}</span>
        <span className="text-muted-foreground">{t.eks[0]} </span>
        <Link to={t.eks[1]} className="whitespace-nowrap underline underline-offset-2 hover:opacity-80">{c.caseLink}</Link>
      </dd>
    )}
    {(t.rel?.length || t.link) && (
      <dd className={`${hid}flex m-0 mt-auto pt-5 flex-wrap items-center gap-x-4 gap-y-2`}>
        {t.link && (
          <Link to={t.link[0]} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-foreground hover:gap-2.5 transition-all">
            {t.link[1]} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
        {t.rel && (
          <span className="flex flex-wrap gap-1.5 text-[12.5px]">
            <span className="text-muted-foreground">{c.seeAlso}</span>
            {t.rel.map((r) => (
              <a key={r} href={`#${slug(r)}`} className="rounded-full border border-border px-2 py-px text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors">{r}</a>
            ))}
          </span>
        )}
      </dd>
    )}
    {extra && !open && (
      <button type="button" onClick={() => setOpen(true)} className="md:hidden mt-3 self-start text-[14px] font-semibold text-foreground underline underline-offset-4">
        {c.readMore}
      </button>
    )}
  </div>
  );
};

const GlossaryPage: React.FC<{ lang: Lang }> = ({ lang }) => {
  const c = COPY[lang];
  const PAGE_URL = `https://beta-ads.no${c.path}`;
  const sorted = useMemo(() => [...c.terms].sort((a, b) => a.term.localeCompare(b.term, c.sortLocale)), [c]);
  const allLetters = useMemo(() => Array.from(new Set(sorted.map((t) => t.term[0].toUpperCase()))), [sorted]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  /* Deep links like /ordbok#cpm: the lazy route mounts after the browser tried the hash. */
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 50);
    return () => window.clearTimeout(t);
  }, []);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return sorted.filter(
      (t) => (cat === "all" || t.cat === cat) && (!needle || [t.term, t.aka, t.short, t.more].some((x) => x?.toLowerCase().includes(needle))),
    );
  }, [q, cat, sorted]);
  const groups = useMemo(() => {
    const ls = Array.from(new Set(shown.map((t) => t.term[0].toUpperCase())));
    return ls.map((l) => ({ l, items: shown.filter((t) => t.term[0].toUpperCase() === l) }));
  }, [shown]);
  const present = new Set(groups.map((g) => g.l));

  return (
    <>
      <SEO
        title={c.title}
        description={c.description}
        canonical={c.path}
        locale={c.locale}
        alternates={[
          { hreflang: "no", href: "/ordbok" },
          { hreflang: "en", href: "/glossary" },
          { hreflang: "x-default", href: "/glossary" },
        ]}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "DefinedTermSet",
            "@id": `${PAGE_URL}#terms`,
            name: c.setName,
            inLanguage: c.inLanguage,
            url: PAGE_URL,
            dateModified: UPDATED,
            publisher: { "@id": "https://beta-ads.no/#organization" },
            hasDefinedTerm: sorted.map((t) => ({
              "@type": "DefinedTerm",
              name: t.term,
              ...(t.aka ? { alternateName: t.aka } : {}),
              description: t.short,
              url: `${PAGE_URL}#${slug(t.term)}`,
              inDefinedTermSet: `${PAGE_URL}#terms`,
            })),
          },
          faqLd(c.faqs),
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: c.home, item: "https://beta-ads.no/" },
              { "@type": "ListItem", position: 2, name: c.crumb, item: PAGE_URL },
            ],
          },
        ]}
      />
      <style>{`
        @keyframes ord-fill { 0% { width: 0 } 85% { width: 100% } 100% { width: 100% } }
        .ord-fill { animation: ord-fill 7s cubic-bezier(.4,0,.2,1) infinite; }
        @keyframes ord-ping { 0% { transform: scale(1); opacity: .7 } 80%,100% { transform: scale(2.1); opacity: 0 } }
        .ord-ping { animation: ord-ping 2.4s cubic-bezier(0,0,.2,1) infinite; }
        @media (prefers-reduced-motion: reduce) { .ord-fill { animation: none; width: 100% } .ord-ping { animation: none; opacity: 0 } }
      `}</style>

      <div className="min-h-screen bg-background text-foreground">
        <header className={`${W} pt-28 md:pt-36 pb-12 md:pb-16`}>
          <nav aria-label={c.crumbsLabel} className="mb-6 text-[13px] text-muted-foreground">
            <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-foreground transition-colors">{c.home}</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">{c.crumb}</li>
            </ol>
          </nav>
          <div className={`${kicker} mb-5`}>{c.kicker(c.terms.length)}</div>
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-16 items-end">
            <h1 className="text-[2.4rem] leading-[1.04] sm:text-6xl lg:text-[4.2rem] font-bold tracking-[-0.03em] m-0">
              {c.h1[0]} <span className="hl">{c.h1[1]}</span>
            </h1>
            <div>
              <p className="m-0 text-lg text-muted-foreground leading-relaxed">
                {c.intro}
              </p>
              <label className="mt-6 flex h-12 items-center gap-3 rounded-full border border-border bg-card px-5 focus-within:border-foreground/40 transition-colors">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">{c.searchLabel}</span>
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={c.placeholder}
                  className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
                />
                {q && (
                  <button type="button" onClick={() => setQ("")} aria-label={c.clear} className="text-muted-foreground hover:text-foreground">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
            </div>
          </div>
        </header>

        <section className={`${W} pb-16 md:pb-24`} aria-labelledby="i-en-sending">
          <h2 id="i-en-sending" className="sr-only">{c.figH}</h2>
          <StreamFigure c={c} sorted={sorted} />
        </section>

        <div className="sticky top-16 z-20 border-y border-border bg-background">
          <div className={`${W} flex flex-col gap-2 py-3 xl:flex-row xl:items-center xl:justify-between`}>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5" role="group" aria-label={c.catsLabel}>
              {[["all", c.all] as const, ...c.cats.map((k) => [k, k] as const)].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCat(key)}
                  aria-pressed={cat === key}
                  className={`h-8 shrink-0 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                    cat === key ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <nav aria-label={c.lettersLabel} className="-mx-1 flex gap-0.5 overflow-x-auto px-1">
              {allLetters.map((l) =>
                present.has(l) ? (
                  <a key={l} href={`#bokstav-${l}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold hover:bg-foreground/[0.06] transition-colors">{l}</a>
                ) : (
                  <span key={l} className="flex h-8 w-8 shrink-0 items-center justify-center text-[13px] font-semibold text-muted-foreground/40" aria-hidden="true">{l}</span>
                ),
              )}
            </nav>
          </div>
        </div>

        <div aria-live="polite" className="sr-only">{c.shown(shown.length)}</div>

        {groups.length === 0 && (
          <section className={`${W} py-20`}>
            <p className="m-0 text-lg text-muted-foreground">
              {c.none(q)}
              <a href={SALES_MAIL} className="text-foreground underline underline-offset-2">sales@beta-ads.no</a>.
            </p>
          </section>
        )}

        {groups.map(({ l, items }) => (
          <section key={l} id={`bokstav-${l}`} className="scroll-mt-40 border-b border-border py-12 md:py-16">
            <div className={`${W} grid lg:grid-cols-[0.25fr_1.75fr] gap-6 lg:gap-16`}>
              <div className="text-5xl md:text-7xl font-bold tracking-tight leading-none text-foreground/15" aria-hidden="true">{l}</div>
              <dl className="m-0 grid gap-4 md:grid-cols-2">
                {items.map((t) => (
                  <TermCard key={t.term} t={t} c={c} />
                ))}
              </dl>
            </div>
          </section>
        ))}

        <Faq title={c.faqTitle} faqs={c.faqs} />

        <section className="border-t border-border py-16 md:py-24">
          <div className={`${W} flex flex-col md:flex-row md:items-end md:justify-between gap-8`}>
            <div className="max-w-2xl">
              <h2 className={h2}>{c.ctaH}</h2>
              <p className="mt-4 mb-0 text-muted-foreground leading-relaxed">
                {c.ctaP}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/demo" data-cta="book" className="inline-flex items-center h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">{c.ctaBook}</Link>
              <GhostLink to={c.ctaPrice[0]}>{c.ctaPrice[1]}</GhostLink>
              <GhostBtn href={SALES_MAIL} cta="email">sales@beta-ads.no</GhostBtn>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default GlossaryPage;
