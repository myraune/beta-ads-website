import React from "react";
import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { SALES_MAIL, W, kicker, h2, GhostBtn, GhostLink } from "@/components/working/shared";

/* Norwegian glossary for livestream advertising. One page, one anchor per term.
   Rules:
     - general terms are explained neutrally;
     - anything about Beta Ads must already be stated elsewhere on the site
       (Pricing, Norge, TwitchByraNorge, the case studies);
     - links only to routes that exist in App.tsx. */

const UPDATED = "2026-12-20";
const PATH = "/ordbok";
const PAGE_URL = `https://beta-ads.no${PATH}`;
const TITLE = "Ordbok: livestream-annonsering, Twitch og streamere | Beta Ads";
const DESCRIPTION =
  "Ord og forkortelser du møter når du kjøper reklame på Twitch, YouTube, Kick og TikTok LIVE: CPM, fullført visning, overlay, samtidige seere, VOD og flere, forklart kort på norsk.";

type Term = { term: string; text: string; link?: [string, string] };

const terms: Term[] = [
  {
    term: "Adblock",
    text: "Programmer som skjuler annonser i nettleseren. De stopper vanlige annonser som Twitch legger inn før eller midt i sendingen. En annonse som er en del av selve bildet i sendingen, blir ikke stoppet.",
  },
  {
    term: "Brand safety",
    text: "At annonsen ikke dukker opp ved siden av innhold merkevaren ikke vil bli forbundet med. I livestreaming handler det om hvilke streamere, spill og kategorier kampanjen får gå i, og hva som blir sagt i sendingen.",
    link: ["/brand-safety", "Slik jobber vi med brand safety"],
  },
  {
    term: "Brief",
    text: "Bestillingen fra annonsøren: mål, målgruppe, budsjett, tidsrom, budskap og hva som ikke er lov. Jo tydeligere brief, jo enklere er det å velge riktige streamere.",
  },
  {
    term: "Chat-kommando",
    text: "Et ord seerne skriver i chatten, for eksempel !tilbud, som får en bot til å svare med en lenke. Slik får seerne lenken uten at streameren må lese den opp.",
    link: ["/livestream-chat-engagement", "Mer om chat i kampanjer"],
  },
  {
    term: "CPM",
    text: "Pris per 1 000 visninger (cost per mille). Den vanligste måten å prise digital reklame på. Spør alltid hva som teller som en visning, for det varierer mye mellom leverandører.",
    link: ["/twitch-annonsering-pris", "Hva Twitch-annonsering koster"],
  },
  {
    term: "CPV",
    text: "Pris per visning (cost per view). Brukes særlig om video, der en visning ofte betyr at et bestemt antall sekunder er sett.",
  },
  {
    term: "Effektiv CPM",
    text: "Det du faktisk betaler per 1 000 visninger når hele kampanjen er levert. Hos Beta Ads ligger den på 100 til 300 kr, avhengig av kampanjen.",
    link: ["/pricing", "Se priser"],
  },
  {
    term: "Fullført visning",
    text: "En visning der annonsen ble spilt helt ferdig på skjermen. Beta Ads tar betalt per 1 000 fullførte visninger, og visninger som ikke blir levert, får du tilbake.",
    link: ["/pricing", "Slik prises kampanjene"],
  },
  {
    term: "Gaming-influencer",
    text: "En person som lager innhold om spill, ofte både live på Twitch eller YouTube og i korte videoer. Et samarbeid kan være alt fra én sponset sending til en lengre avtale.",
    link: ["/gaming-influencer-byra-norge", "Slik når du gamere i Norge"],
  },
  {
    term: "Just Chatting",
    text: "Kategorien på Twitch der streameren prater med chatten i stedet for å spille. Den er en av de største kategoriene på Twitch.",
  },
  {
    term: "Kampanjerapport",
    text: "Oppsummeringen etter kampanjen: visninger, klikk, hvilke streamere som sendte og når. En god rapport viser tall per sending, ikke bare totalen.",
    link: ["/case-studies", "Se kundesaker med tall"],
  },
  {
    term: "Kategori",
    text: "Det en sending er merket med på Twitch, som regel spillet eller Just Chatting. Kategorien sier mye om hvem som ser på, og brukes til å velge streamere.",
  },
  {
    term: "Kick",
    text: "En strømmeplattform som ligner Twitch, startet i 2022. Mange streamere sender både på Twitch og Kick.",
    link: ["/kick-annonsering", "Annonsering på Kick"],
  },
  {
    term: "Klikkrate",
    text: "Andelen av dem som så annonsen, som også klikket (CTR, click-through rate). Regnes som klikk delt på visninger.",
  },
  {
    term: "Livestream-annonsering",
    text: "Reklame som vises mens noen sender direkte, enten som annonser plattformen legger inn, eller som en del av sendingen hos streameren.",
    link: ["/norge", "Twitch-annonsering i Norge"],
  },
  {
    term: "Overlay",
    text: "Grafikk som ligger oppå bildet i sendingen, for eksempel en logo eller en animert annonse i et hjørne. Den vises mens innholdet fortsetter, i stedet for å avbryte det.",
    link: ["/twitch-byra-norge", "Slik brukes overlay i kampanjer"],
  },
  {
    term: "Pre-roll og midroll",
    text: "Videoannonser som Twitch selv legger inn før sendingen starter (pre-roll) eller midt i den (midroll). Twitchs egne annonser selges av Amazon.",
    link: ["/twitch-advertising-companies-nordics", "Hvem som selger Twitch-annonser i Norden"],
  },
  {
    term: "Programmatisk kjøp",
    text: "Annonser kjøpt automatisk gjennom en kjøpsplattform, der prisen settes i en auksjon. Twitchs egne annonser kan kjøpes slik gjennom Amazon DSP.",
    link: ["/programmatic", "Programmatisk kjøp hos Beta Ads"],
  },
  {
    term: "Raid",
    text: "Når en streamer avslutter sendingen og sender alle seerne sine videre til en annen kanal. Det gir et kortvarig hopp i antall seere hos den som mottar.",
  },
  {
    term: "Rekkevidde",
    text: "Hvor mange ulike personer som har sett annonsen minst én gang. Ikke det samme som visninger, der samme person kan telles flere ganger.",
  },
  {
    term: "Repris (VOD)",
    text: "Opptaket av sendingen som ligger på kanalen etterpå (video on demand). Grafikk som var med i sendingen, er med i reprisen også, og kan få visninger etter at sendingen er slutt.",
  },
  {
    term: "Samtidige seere",
    text: "Hvor mange som ser på en sending i samme øyeblikk (concurrent viewers). Gjennomsnittet over sendingen er det vanligste målet på hvor stor en streamer er.",
  },
  {
    term: "Sponsorat",
    text: "En avtale der én streamer får betalt for å vise eller snakke om et produkt, ofte til en fast pris for et bestemt antall sendinger.",
    link: ["/sponse-streamer-pris", "Hva det koster å sponse en streamer"],
  },
  {
    term: "Streamer",
    text: "En person som sender direkte på nett, ofte mens de spiller eller prater med chatten. Kalles også skaper eller creator.",
  },
  {
    term: "TikTok LIVE",
    text: "Direktesendinger på TikTok. Formatet vokser, og mange streamere sender på TikTok LIVE ved siden av Twitch eller YouTube.",
    link: ["/tiktok-live-advertising", "Annonser på TikTok LIVE"],
  },
  {
    term: "Twitch",
    text: "Den største plattformen for direktesendinger om spill, eid av Amazon. Seerne er i stor grad unge menn.",
    link: ["/twitch-byra-norge", "Twitch-byrå i Norge"],
  },
  {
    term: "Unike seere",
    text: "Antall ulike personer som har vært innom en sending eller kampanje. Brukes for å skille mellom mange visninger hos få og færre visninger hos mange.",
  },
  {
    term: "Visningsbevis",
    text: "Dokumentasjon på at annonsen faktisk ble vist. Hos Beta Ads tas hver visning opp som et klipp, så du kan se den i ettertid.",
    link: ["/how-it-works", "Slik fungerer det"],
  },
  {
    term: "YouTube Live",
    text: "Direktesendinger på YouTube. Sendingen blir som regel liggende som en vanlig video på kanalen etterpå.",
    link: ["/youtube-advertising", "Annonser på YouTube"],
  },
];

const slug = (s: string) =>
  s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const sorted = [...terms].sort((a, b) => a.term.localeCompare(b.term, "nb"));
const letters = Array.from(new Set(sorted.map((t) => t.term[0].toUpperCase())));
const byLetter = letters.map((l) => ({ l, items: sorted.filter((t) => t.term[0].toUpperCase() === l) }));

const Ordbok: React.FC = () => (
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
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 lg:gap-16 items-end">
          <h1 className="text-[2.4rem] leading-[1.04] sm:text-6xl lg:text-[4.2rem] font-bold tracking-[-0.03em] m-0">
            Ordbok for <span className="hl">livestream-annonsering</span>
          </h1>
          <p className="m-0 text-lg text-muted-foreground leading-relaxed">
            Ordene du møter når du kjøper reklame på Twitch, YouTube, Kick og TikTok LIVE, forklart kort på norsk.
          </p>
        </div>
        <nav aria-label="Bokstaver" className="mt-10 flex flex-wrap gap-2">
          {letters.map((l) => (
            <a key={l} href={`#bokstav-${l}`} className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border text-sm font-semibold hover:bg-foreground/[0.06] transition-colors">
              {l}
            </a>
          ))}
        </nav>
      </header>

      {byLetter.map(({ l, items }) => (
        <section key={l} id={`bokstav-${l}`} className="scroll-mt-20 border-t border-border py-12 md:py-16">
          <div className={`${W} grid lg:grid-cols-[0.3fr_1.7fr] gap-6 lg:gap-16`}>
            <h2 className={h2}>{l}</h2>
            <dl className="m-0 grid gap-8">
              {items.map((t) => (
                <div key={t.term} id={slug(t.term)} className="scroll-mt-24 max-w-2xl">
                  <dt className="text-[19px] font-semibold tracking-tight">{t.term}</dt>
                  <dd className="m-0 mt-2 text-[15.5px] leading-relaxed text-muted-foreground">
                    {t.text}
                    {t.link && (
                      <>
                        {" "}
                        <Link to={t.link[0]} className="text-foreground underline underline-offset-2 hover:opacity-80">{t.link[1]}</Link>
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}

      <section className="border-t border-border py-16 md:py-24">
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

export default Ordbok;
