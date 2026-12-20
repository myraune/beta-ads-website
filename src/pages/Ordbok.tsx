import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";
import { SEO } from "@/components/SEO";
import { SALES_MAIL, W, kicker, h2, GhostBtn, GhostLink } from "@/components/working/shared";

/* Norwegian glossary for livestream advertising. One page, one anchor per term.
   Rules:
     - general terms are explained neutrally, without size or audience claims we can't source;
     - anything about Beta Ads must already be stated elsewhere on the site
       (Pricing, TwitchAnnonseringPris, Norge, TwitchByraNorge, the case studies);
     - links only to routes that exist in App.tsx.
   The annotated frame is the Samsung Galaxy S25 Ultra campaign (/case-study/samsung). */

const UPDATED = "2026-12-20";
const PATH = "/ordbok";
const PAGE_URL = `https://beta-ads.no${PATH}`;
const TITLE = "Ordbok: livestream-annonsering, Twitch og streamere | Beta Ads";
const DESCRIPTION =
  "Ord og forkortelser du møter når du kjøper reklame på Twitch, YouTube, Kick og TikTok LIVE: CPM, fullført visning, overlay, samtidige seere, VOD og flere, forklart kort på norsk.";

type Cat = "Pris" | "Måling" | "Format" | "Plattform" | "Kjøp";
const CATS: Cat[] = ["Pris", "Måling", "Format", "Plattform", "Kjøp"];
type Term = { term: string; cat: Cat; text: string; link?: [string, string] };

const terms: Term[] = [
  { term: "Adblock", cat: "Format", text: "Programmer som skjuler annonser i nettleseren. De stopper vanlige annonser som Twitch legger inn før eller midt i sendingen. En annonse som er en del av selve bildet i sendingen, blir ikke stoppet." },
  { term: "Brand safety", cat: "Kjøp", text: "At annonsen ikke dukker opp ved siden av innhold merkevaren ikke vil bli forbundet med. I livestreaming handler det om hvilke streamere, spill og kategorier kampanjen får gå i, og hva som blir sagt i sendingen.", link: ["/brand-safety", "Slik jobber vi med brand safety"] },
  { term: "Brief", cat: "Kjøp", text: "Bestillingen fra annonsøren: mål, målgruppe, budsjett, tidsrom, budskap og hva som ikke er lov. Jo tydeligere brief, jo enklere er det å velge riktige streamere." },
  { term: "Chat-kommando", cat: "Format", text: "Et ord seerne skriver i chatten, for eksempel !samsung, som får en bot til å svare med en lenke. Slik får seerne lenken uten at streameren må lese den opp.", link: ["/livestream-chat-engagement", "Mer om chat i kampanjer"] },
  { term: "CPM", cat: "Pris", text: "Pris per 1 000 visninger (cost per mille). Den vanligste måten å prise digital reklame på. Spør alltid hva som teller som en visning, for det varierer mye mellom leverandører.", link: ["/twitch-annonsering-pris", "Hva Twitch-annonsering koster"] },
  { term: "CPV", cat: "Pris", text: "Pris per visning (cost per view). Brukes særlig om video, der en visning ofte betyr at et bestemt antall sekunder er sett." },
  { term: "Effektiv CPM", cat: "Pris", text: "Det du faktisk betaler per 1 000 visninger når hele kampanjen er levert. Hos Beta Ads ligger den på 100 til 300 kr, avhengig av kampanjen.", link: ["/twitch-annonsering-pris", "Se hva som avgjør prisen"] },
  { term: "Fullført visning", cat: "Måling", text: "En visning der annonsen ble spilt helt ferdig på skjermen. Beta Ads tar betalt per 1 000 fullførte visninger, og visninger som ikke blir levert, får du tilbake.", link: ["/pricing", "Slik prises kampanjene"] },
  { term: "Gaming-influencer", cat: "Kjøp", text: "En person som lager innhold om spill, ofte både live på Twitch eller YouTube og i korte videoer. Et samarbeid kan være alt fra én sponset sending til en lengre avtale.", link: ["/gaming-influencer-byra-norge", "Slik når du gamere i Norge"] },
  { term: "Influencermarkedsføring", cat: "Kjøp", text: "Når en merkevare betaler personer med et publikum for å vise eller snakke om produktet. På Twitch skjer det enten som avtale med én streamer, eller som én annonse som går hos mange samtidig.", link: ["/gaming-influencer-byra-norge", "Forskjellen på de to"] },
  { term: "Just Chatting", cat: "Plattform", text: "Kategorien på Twitch der streameren prater med chatten i stedet for å spille." },
  { term: "Kampanjerapport", cat: "Måling", text: "Oppsummeringen etter kampanjen: visninger, klikk, hvilke streamere som sendte og når. En god rapport viser tall per sending, ikke bare totalen.", link: ["/case-studies", "Se kundesaker med tall"] },
  { term: "Kategori", cat: "Plattform", text: "Det en sending er merket med på Twitch, som regel spillet eller Just Chatting. Kategorien sier mye om hvem som ser på, og brukes til å velge streamere." },
  { term: "Kick", cat: "Plattform", text: "En strømmeplattform som ligner Twitch, startet i 2022. Mange streamere sender både på Twitch og Kick.", link: ["/kick-annonsering", "Annonsering på Kick"] },
  { term: "Klikkrate", cat: "Måling", text: "Andelen av dem som så annonsen, som også klikket (CTR, click-through rate). Regnes som klikk delt på visninger." },
  { term: "Livestream-annonsering", cat: "Kjøp", text: "Reklame som vises mens noen sender direkte, enten som annonser plattformen legger inn, eller som en del av sendingen hos streameren.", link: ["/norge", "Twitch-annonsering i Norge"] },
  { term: "Native annonsering", cat: "Format", text: "Reklame som er en del av innholdet i stedet for å avbryte det. I en livestream betyr det at annonsen ligger i bildet mens streameren fortsetter.", link: ["/twitch-byra-norge", "Slik ser det ut på Twitch"] },
  { term: "Overlay", cat: "Format", text: "Grafikk som ligger oppå bildet i sendingen, for eksempel en logo eller en animert annonse i et hjørne. Den vises mens innholdet fortsetter, i stedet for å avbryte det.", link: ["/twitch-byra-norge", "Slik brukes overlay i kampanjer"] },
  { term: "Pre-roll og midroll", cat: "Format", text: "Videoannonser som Twitch selv legger inn før sendingen starter (pre-roll) eller midt i den (midroll). Twitchs egne annonser selges av Amazon.", link: ["/twitch-advertising-companies-nordics", "Hvem som selger Twitch-annonser i Norden"] },
  { term: "Programmatisk kjøp", cat: "Kjøp", text: "Annonser kjøpt automatisk gjennom en kjøpsplattform, der prisen settes i en auksjon. Twitchs egne annonser kan kjøpes slik gjennom Amazon DSP.", link: ["/programmatic", "Programmatisk kjøp hos Beta Ads"] },
  { term: "Raid", cat: "Plattform", text: "Når en streamer avslutter sendingen og sender alle seerne sine videre til en annen kanal. Det gir et kortvarig hopp i antall seere hos den som mottar." },
  { term: "Rekkevidde", cat: "Måling", text: "Hvor mange ulike personer som har sett annonsen minst én gang. Ikke det samme som visninger, der samme person kan telles flere ganger." },
  { term: "Repris (VOD)", cat: "Plattform", text: "Opptaket av sendingen som ligger på kanalen etterpå (video on demand). Grafikk som var med i sendingen, er med i reprisen også, og kan få visninger etter at sendingen er slutt." },
  { term: "Samtidige seere", cat: "Måling", text: "Hvor mange som ser på en sending i samme øyeblikk (concurrent viewers). Gjennomsnittet over sendingen er det vanligste målet på hvor stor en streamer er." },
  { term: "Sponsorat", cat: "Kjøp", text: "En avtale der én streamer får betalt for å vise eller snakke om et produkt, ofte til en fast pris for et bestemt antall sendinger.", link: ["/sponse-streamer-pris", "Hva det koster å sponse en streamer"] },
  { term: "Streamer", cat: "Plattform", text: "En person som sender direkte på nett, ofte mens de spiller eller prater med chatten. Kalles også skaper eller creator." },
  { term: "TikTok LIVE", cat: "Plattform", text: "Direktesendinger på TikTok. Mange streamere sender på TikTok LIVE ved siden av Twitch eller YouTube.", link: ["/tiktok-live-advertising", "Annonser på TikTok LIVE"] },
  { term: "Twitch", cat: "Plattform", text: "Plattform for direktesendinger, mest kjent for spill. Eid av Amazon siden 2014.", link: ["/twitch-byra-norge", "Twitch-byrå i Norge"] },
  { term: "Twitch-reklame", cat: "Kjøp", text: "Samlebegrep for reklame på Twitch. Det kan være Twitchs egne videoannonser, en sponset streamer eller en annonse inne i sendingen hos mange streamere samtidig.", link: ["/twitch-annonsering-pris", "Hva de ulike typene koster"] },
  { term: "Unike seere", cat: "Måling", text: "Antall ulike personer som har vært innom en sending eller kampanje. Brukes for å skille mellom mange visninger hos få og færre visninger hos mange." },
  { term: "Visningsbevis", cat: "Måling", text: "Dokumentasjon på at annonsen faktisk ble vist. Hos Beta Ads tas hver visning opp som et klipp, så du kan se den i ettertid.", link: ["/how-it-works", "Slik fungerer det"] },
  { term: "YouTube Live", cat: "Plattform", text: "Direktesendinger på YouTube. Sendingen blir som regel liggende som en vanlig video på kanalen etterpå.", link: ["/youtube-advertising", "Annonser på YouTube"] },
];

const slug = (s: string) =>
  s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const sorted = [...terms].sort((a, b) => a.term.localeCompare(b.term, "nb"));
const allLetters = Array.from(new Set(sorted.map((t) => t.term[0].toUpperCase())));

/* Hotspots on the Samsung frame, in % of the 16:9 image. */
const spots: { n: number; term: string; x: number; y: number; label: string }[] = [
  { n: 1, term: "Overlay", x: 15.5, y: 72, label: "Overlay" },
  { n: 2, term: "Chat-kommando", x: 21, y: 47.5, label: "Chat" },
  { n: 3, term: "Streamer", x: 62, y: 33, label: "Streamer" },
  { n: 4, term: "Visningsbevis", x: 27.2, y: 92, label: "Visningsbevis" },
  { n: 5, term: "Fullført visning", x: 88, y: 92, label: "Fullført visning" },
];

const Chip: React.FC<{ children: React.ReactNode; dot?: boolean }> = ({ children, dot }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[5px] border border-white/[0.12] bg-black/65 px-2 py-[3px] text-[11.5px] font-semibold text-white">
    {dot && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
    {children}
  </span>
);

const StreamFigure: React.FC = () => (
  <figure className="m-0">
    <div className="dark relative overflow-hidden rounded-[14px] border border-border bg-black">
      <img
        src="/home/samsung-s25-stream-a-1280.webp"
        alt="Samsung Galaxy S25 Ultra-annonse som overlay i en norsk Twitch-sending, med chatten til venstre"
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
      {spots.map((s) => (
        <a
          key={s.n}
          href={`#${slug(s.term)}`}
          className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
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
      {spots.map((s) => (
        <a key={s.n} href={`#${slug(s.term)}`} className="group flex items-start gap-3 text-[14px] leading-snug">
          <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border text-[11px] font-semibold">{s.n}</span>
          <span>
            <span className="font-semibold group-hover:underline underline-offset-2">{s.term}</span>
            <span className="block text-muted-foreground">
              {sorted.find((t) => t.term === s.term)!.text.split(". ")[0]}.
            </span>
          </span>
        </a>
      ))}
    </figcaption>
    <p className="mt-4 mb-0 text-[13px] text-muted-foreground">
      Bilde fra Samsungs kampanje for Galaxy S25 Ultra på norsk Twitch.{" "}
      <Link to="/case-study/samsung" className="underline underline-offset-2 hover:text-foreground">Se hele kundesaken</Link>
    </p>
  </figure>
);

const Ordbok: React.FC = () => {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat | "Alle">("Alle");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return sorted.filter(
      (t) => (cat === "Alle" || t.cat === cat) && (!needle || t.term.toLowerCase().includes(needle) || t.text.toLowerCase().includes(needle)),
    );
  }, [q, cat]);
  const groups = useMemo(() => {
    const ls = Array.from(new Set(shown.map((t) => t.term[0].toUpperCase())));
    return ls.map((l) => ({ l, items: shown.filter((t) => t.term[0].toUpperCase() === l) }));
  }, [shown]);
  const present = new Set(groups.map((g) => g.l));

  return (
    <>
      <SEO
        title={TITLE}
        description={DESCRIPTION}
        canonical={PATH}
        locale="no"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "DefinedTermSet",
            "@id": `${PAGE_URL}#ordbok`,
            name: "Ordbok for livestream-annonsering",
            inLanguage: "nb-NO",
            url: PAGE_URL,
            dateModified: UPDATED,
            publisher: { "@id": "https://beta-ads.no/#organization" },
            hasDefinedTerm: sorted.map((t) => ({
              "@type": "DefinedTerm",
              name: t.term,
              description: t.text,
              url: `${PAGE_URL}#${slug(t.term)}`,
              inDefinedTermSet: `${PAGE_URL}#ordbok`,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Hjem", item: "https://beta-ads.no/" },
              { "@type": "ListItem", position: 2, name: "Ordbok", item: PAGE_URL },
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
          <nav aria-label="Brødsmuler" className="mb-6 text-[13px] text-muted-foreground">
            <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-foreground transition-colors">Hjem</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">Ordbok</li>
            </ol>
          </nav>
          <div className={`${kicker} mb-5`}>Ordbok · {terms.length} ord</div>
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-16 items-end">
            <h1 className="text-[2.4rem] leading-[1.04] sm:text-6xl lg:text-[4.2rem] font-bold tracking-[-0.03em] m-0">
              Ordbok for <span className="hl">livestream-annonsering</span>
            </h1>
            <div>
              <p className="m-0 text-lg text-muted-foreground leading-relaxed">
                Ordene du møter når du kjøper reklame på Twitch, YouTube, Kick og TikTok LIVE, forklart kort på norsk.
              </p>
              <label className="mt-6 flex h-12 items-center gap-3 rounded-full border border-border bg-card px-5 focus-within:border-foreground/40 transition-colors">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">Søk i ordboken</span>
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Søk, for eksempel CPM eller overlay"
                  className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
                />
                {q && (
                  <button type="button" onClick={() => setQ("")} aria-label="Tøm søket" className="text-muted-foreground hover:text-foreground">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
            </div>
          </div>
        </header>

        <section className={`${W} pb-16 md:pb-24`} aria-labelledby="i-en-sending">
          <h2 id="i-en-sending" className="sr-only">Ordene i en ekte sending</h2>
          <StreamFigure />
        </section>

        <div className="sticky top-16 z-20 border-y border-border bg-background">
          <div className={`${W} flex flex-col gap-2 py-3 xl:flex-row xl:items-center xl:justify-between`}>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Kategorier">
              {(["Alle", ...CATS] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  aria-pressed={cat === c}
                  className={`h-8 shrink-0 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                    cat === c ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <nav aria-label="Bokstaver" className="-mx-1 flex gap-0.5 overflow-x-auto px-1">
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

        <div aria-live="polite" className="sr-only">{shown.length} ord vises</div>

        {groups.length === 0 && (
          <section className={`${W} py-20`}>
            <p className="m-0 text-lg text-muted-foreground">
              Ingen ord passer «{q}». Mangler det et ord? Skriv til{" "}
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
                  <div key={t.term} id={slug(t.term)} className="scroll-mt-40 rounded-[12px] border border-border p-6 transition-colors hover:border-foreground/25 target:border-signal">
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t.cat}</div>
                    <dt className="mt-2 text-xl font-semibold tracking-tight">
                      <a href={`#${slug(t.term)}`} className="hover:underline underline-offset-4">{t.term}</a>
                    </dt>
                    <dd className="m-0 mt-2 text-[15px] leading-relaxed text-muted-foreground">{t.text}</dd>
                    {t.link && (
                      <dd className="m-0 mt-4">
                        <Link to={t.link[0]} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-foreground hover:gap-2.5 transition-all">
                          {t.link[1]} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </div>
          </section>
        ))}

        <section className="py-16 md:py-24">
          <div className={`${W} flex flex-col md:flex-row md:items-end md:justify-between gap-8`}>
            <div className="max-w-2xl">
              <h2 className={h2}>Vil du se hvordan det ser ut i en ekte sending?</h2>
              <p className="mt-4 mb-0 text-muted-foreground leading-relaxed">
                Fortell oss hva du vil oppnå, så viser vi deg kampanjer fra norske streamere og hva de kostet.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/demo" data-cta="book" className="inline-flex items-center h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">Book en demo</Link>
              <GhostLink to="/twitch-annonsering-pris">Se priser</GhostLink>
              <GhostBtn href={SALES_MAIL} cta="email">sales@beta-ads.no</GhostBtn>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Ordbok;
