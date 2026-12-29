import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Check, Clapperboard, PenTool, Radio, Target, Users, Wallet, type LucideIcon } from "lucide-react";
import { SEO } from "@/components/SEO";
import { KickMark, TwitchMark, YouTubeMark } from "@/components/home-final/marks";

/**
 * Norwegian landing page. The homepage shows the product; this page explains
 * Twitch advertising to someone who has never bought it. Every section heading
 * is a question people ask, answered in one or two lines with a picture.
 * Agency and price queries belong to /twitch-byra-norge and
 * /twitch-annonsering-pris, so this page links there instead of competing.
 * Red marks the ad: in the numbered picture and in the three drawings.
 */

const BOOKING = "https://calendar.app.google/coW5NLQJtLxfRer19";

/* Marker positions are per cent of the 1280x720 picture. */
const steps: { x: number; y: number; t: string; d: string }[] = [
  { x: 36, y: 24, t: "En streamer sender direkte", d: "Her er det DannizTV. Seerne ser på og chatter samtidig." },
  { x: 25, y: 45, t: "Annonsen din ligger i bildet", d: "Den avbryter ikke sendingen, og seerne kan ikke hoppe over den." },
  { x: 38.5, y: 64.5, t: "Seeren skriver en kommando", d: "I denne kampanjen er det !kristiania." },
  { x: 77.5, y: 86.7, t: "Lenken din kommer i chatten", d: "Seeren trykker og havner på nettsiden din." },
];

const you: [LucideIcon, string][] = [
  [Target, "Forteller hvem dere vil nå"],
  [Wallet, "Setter budsjettet"],
  [Check, "Godkjenner annonsen og streamerne"],
];
const we: [LucideIcon, string][] = [
  [Users, "Finner streamere som passer"],
  [PenTool, "Lager annonsen"],
  [Radio, "Får den inn i sendingene"],
  [Clapperboard, "Tar opp hver visning som et klipp"],
  [BarChart3, "Viser visninger og klikk mens det går"],
];

/* Followers: Twitch, rounded, from src/data/norskeStreamere.ts. Not imported:
   the full data file is far too heavy for six names. */
const streamers: [handle: string, name: string, followers: string][] = [
  ["mrsavage", "MrSavage", "4,6 mill. følgere"],
  ["knut", "Knut", "419 000 følgere"],
  ["thomaspaste", "thomasPASTE", "52 000 følgere"],
  ["jonieboi", "Jonieboi", "24 000 følgere"],
  ["miiebiie", "MiieBiie", "9 800 følgere"],
  ["linktona", "Linktona", "7 700 følgere"],
];

/* Headline results as published on each case page. */
const campaigns: { brand: string; to: string; views: number; label: string; logo: string }[] = [
  { brand: "Samsung", to: "/case-study/samsung", views: 800185, label: "800 185", logo: "/lovable-uploads/logo-samsung.png" },
  { brand: "Høyskolen Kristiania", to: "/case-study/kristiania", views: 599252, label: "599 252", logo: "/lovable-uploads/logo-kristiania-mark.svg" },
  { brand: "NKI", to: "/case-study/nki", views: 220003, label: "220 003", logo: "/lovable-uploads/logo-nki.svg" },
  { brand: "Shure", to: "/case-study/shure", views: 182554, label: "182 554", logo: "/lovable-uploads/logo-shure.png" },
  { brand: "Komplett", to: "/case-study/komplett", views: 151278, label: "151 278", logo: "/lovable-uploads/logo-komplett.png" },
  { brand: "Saily", to: "/case-study/saily", views: 102794, label: "102 794", logo: "/lovable-uploads/logo-saily.png" },
  { brand: "Gokstad Akademiet", to: "/case-study/gokstad", views: 100000, label: "100 000+", logo: "/lovable-uploads/logo-gokstad.webp" },
];

/* Line drawings of a stream. `text-signal` is the ad, everything else is the stream. */
const Person = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="currentColor" opacity=".28">
    <circle cx="0" cy="-20" r="15" />
    <path d="M-32 34c0-22 14-34 32-34s32 12 32 34z" />
  </g>
);
const Screen = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 320 180" className="block w-full h-auto text-foreground" aria-hidden="true">
    <rect x="1" y="1" width="318" height="178" rx="12" fill="currentColor" fillOpacity=".04" stroke="currentColor" strokeOpacity=".16" />
    {children}
  </svg>
);
const DrawVideoAd = () => (
  <Screen>
    <g className="text-signal">
      <rect x="1" y="1" width="318" height="178" rx="12" fill="currentColor" />
    </g>
    <path d="M146 68l36 22-36 22z" fill="#fff" />
    <rect x="16" y="158" width="288" height="4" rx="2" fill="#fff" fillOpacity=".35" />
    <rect x="16" y="158" width="96" height="4" rx="2" fill="#fff" />
  </Screen>
);
const DrawOneStreamer = () => (
  <Screen>
    <Person x={150} y={132} s={1.4} />
    <g className="text-signal">
      <rect x="206" y="84" width="30" height="54" rx="6" fill="currentColor" />
    </g>
  </Screen>
);
const DrawManyStreamers = () => (
  <svg viewBox="0 0 320 180" className="block w-full h-auto text-foreground" aria-hidden="true">
    {[0, 1, 2].flatMap((r) =>
      [0, 1, 2].map((c) => (
        <g key={`${r}${c}`} transform={`translate(${1 + c * 108} ${1 + r * 61})`}>
          <rect width="102" height="55" rx="7" fill="currentColor" fillOpacity=".04" stroke="currentColor" strokeOpacity=".16" />
          <Person x={56} y={42} s={0.38} />
          <g className="text-signal">
            <rect x="7" y="33" width="24" height="15" rx="3" fill="currentColor" />
          </g>
        </g>
      )),
    )}
  </svg>
);

/* Facts on Twitch's own ads and streamer deals: same sources as TwitchAnnonseringPris.tsx. */
const waysToBuy: { title: string; body: string; price: string; link: [string, string]; draw: React.FC }[] = [
  {
    title: "Twitchs egne annonser",
    body: "Reklamefilmen din avbryter sendingen. Selges av Amazon, og en adblocker kan stoppe den.",
    price: "Auksjon, uten offentlig prisliste",
    link: ["/ordbok#pre-roll-og-midroll", "Om pre-roll og midroll"],
    draw: DrawVideoAd,
  },
  {
    title: "Avtale med én streamer",
    body: "Streameren viser produktet i sin egen sending. Passer når du vil knyttes til én person.",
    price: "Fast sum per avtale",
    link: ["/sponse-streamer-pris", "Hva det koster å sponse"],
    draw: DrawOneStreamer,
  },
  {
    title: "Annonse hos mange samtidig",
    body: "Annonsen ligger i bildet hos mange streamere, og sendingen fortsetter. Det er dette vi gjør.",
    price: "Fra 100 000 kr",
    link: ["/twitch-annonsering-pris", "Slik settes prisen"],
    draw: DrawManyStreamers,
  },
];

const reading: [string, string][] = [
  ["/blog/twitch-annonsering-norge-guide", "Guide til Twitch-annonsering i Norge"],
  ["/twitch-byra-norge", "Slik velger du Twitch-byrå"],
  ["/ordbok", "Ordbok for livestream-annonsering"],
];

const wrap = "max-w-7xl mx-auto px-6 lg:px-12";
const h2 = "text-3xl md:text-4xl lg:text-5xl font-light tracking-tight text-foreground leading-[1.1]";
const lead = "mt-4 text-base md:text-lg text-muted-foreground leading-relaxed max-w-xl";
const textLink = "inline-flex items-center gap-2 text-sm font-medium text-foreground hover:gap-3 transition-all";

const BookButton = ({ inverted = false }: { inverted?: boolean }) => (
  <a
    href={BOOKING}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center gap-2 px-7 h-12 rounded-full text-sm font-medium transition-opacity hover:opacity-90 ${
      inverted ? "bg-background text-foreground" : "bg-primary text-primary-foreground"
    }`}
  >
    Book en prat <ArrowRight size={14} />
  </a>
);

const Numeral = ({ n, className = "" }: { n: number; className?: string }) => (
  <span className={`grid place-items-center w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-signal text-white text-xs lg:text-sm font-bold ${className}`}>{n}</span>
);

const TaskList = ({ title, items }: { title: string; items: [LucideIcon, string][] }) => (
  <div>
    <h3 className="text-lg font-semibold text-foreground pb-4 border-b border-foreground">{title}</h3>
    <ul className="list-none m-0 p-0">
      {items.map(([Icon, t]) => (
        <li key={t} className="flex items-center gap-4 py-4 border-b border-border text-base text-foreground">
          <Icon className="w-6 h-6 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  </div>
);

/* One list for both the page and the FAQPage schema, so they cannot drift apart. */
const faqs: { q: string; a: string }[] = [
  {
    q: "Hva koster en Twitch-kampanje i Norge?",
    a: "Kampanjer hos Beta Ads starter på 100 000 kr, og effektiv CPM er 100 til 300 kr. Du betaler per 1 000 visninger som faktisk ble spilt av, og visninger som ikke ble levert, får du tilbake.",
  },
  {
    q: "Hvordan fungerer overlay-annonsering på Twitch?",
    a: "En overlay er grafikk som ligger i selve videobildet mens streameren fortsetter sendingen. Den avbryter ikke, og en adblocker kan ikke fjerne den.",
  },
  {
    q: "Hvem passer Twitch-annonsering for?",
    a: "Merker som vil nå unge voksne og folk som spiller. Hos oss har teknologimerker, nettbutikker, skoler og apper kjørt kampanjer, blant annet Samsung, Komplett, Høyskolen Kristiania og Saily. Skal du bare nå folk over 50, eller trenger du salg fra første dag, er andre kanaler ofte riktigere.",
  },
  {
    q: "Bør vi velge Twitch eller YouTube?",
    a: "Twitch er direktesendinger, der seerne snakker med streameren mens det skjer. YouTube har både direktesendinger og vanlige videoer. Vanlige YouTube-annonser kjøper du i Google Ads. Vi legger annonser i direktesendinger på begge, så du kan også velge streamere fra begge plattformene i samme kampanje.",
  },
  {
    q: "Kan vi målrette mot norske seere?",
    a: "Ja, gjennom hvilke streamere som er med. Vi velger ut fra land, språk og spill eller kategori. En norsk streamer kan ha mange seere i andre land, så be alltid om å få se hvor seerne bor.",
  },
  {
    q: "Hvem ser på Twitch i Norge?",
    a: "Det varierer fra streamer til streamer. I Norstats kampanje med oss var hele publikummet menn, og 76 % var mellom 18 og 24 år. Be om fordelingen for streamerne du vurderer, ikke for Twitch som helhet.",
  },
  {
    q: "Hvordan måles effekten?",
    a: "Vi teller visninger som ble spilt helt ferdig, klikk og klikkrate per streamer, og stemmer hvis annonsen har en avstemning. Hver visning tas opp som et klipp. Salg og påmeldinger måler du på egen nettside, med en sporet lenke fra kampanjen.",
  },
  {
    q: "Hvilke norske merkevarer har annonsert på Twitch?",
    a: "Samsung, Shure, Komplett, Høyskolen Kristiania, NKI, Gokstad Akademiet og Saily har kjørt kampanjer med Beta Ads hos norske streamere. Resultatene ligger i kundesakene.",
  },
  {
    q: "Hvor raskt kan en kampanje starte?",
    a: "Vanligvis 5–10 virkedager etter at briefen er godkjent. Vi finner streamere, lager annonsen og setter opp det tekniske. Du godkjenner streamerlisten og designet.",
  },
  {
    q: "Hva slags rapportering får vi?",
    a: "Du følger visninger, klikk og klikkrate i dashbordet mens kampanjen går. Når den er ferdig, får du én rapport du kan sende videre.",
  },
];

const Norge: React.FC = () => (
    <div className="min-h-screen">
      <SEO
        title="Twitch i Norge: slik fungerer reklame i livestreams | Beta Ads"
        description="Hva Twitch er, hvem som ser på i Norge, og hvordan en annonse havner i en direktesending. Med ekte kampanjer, priser fra 100 000 kr og svar på vanlige spørsmål."
        canonical="/norge"
        locale="no"
        ogImageAlt="Beta Ads - native Twitch-annonsering for norske merkevarer"
        alternates={[
          { hreflang: "no", href: "/norge" },
          { hreflang: "en", href: "/" },
          { hreflang: "x-default", href: "/" },
        ]}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Slik fungerer reklame på Twitch i Norge",
            description:
              "Forklarer hvordan reklame i direktesendinger på Twitch fungerer i Norge, med eksempler, publikumstall og pris.",
            url: "https://beta-ads.no/norge",
            inLanguage: "no",
            isPartOf: { "@id": "https://beta-ads.no/#website" },
            about: { "@id": "https://beta-ads.no/#organization" },
          },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Native Twitch-annonsering for norske merkevarer",
            serviceType: "Livestream advertising",
            provider: { "@id": "https://beta-ads.no/#organization" },
            areaServed: { "@type": "Country", name: "Norway" },
            inLanguage: "no",
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: "no",
            mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Hjem", item: "https://beta-ads.no/" },
              { "@type": "ListItem", position: 2, name: "Twitch-annonsering Norge", item: "https://beta-ads.no/norge" },
            ],
          },
        ]}
      />

      {/* ── SLIK FUNGERER DET ── */}
      <section className={`${wrap} pt-28 lg:pt-32 pb-16 lg:pb-24`}>
        <h1 className="text-[2.1rem] sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight text-foreground max-w-4xl">
          Slik fungerer reklame <span className="hl whitespace-nowrap">på Twitch i Norge</span>
        </h1>
        <p className="mt-5 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl">
          På Twitch sender folk direkte, og seerne chatter med dem. Vi legger annonsen din inn i sendingen.
        </p>
        <div className="mt-10 lg:mt-12 grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-8 lg:gap-12 items-center">
          <figure className="m-0">
            <div className="relative -mx-6 sm:mx-0 sm:rounded-2xl overflow-hidden">
              <img
                src="/lovable-uploads/home-case-kristiania.webp"
                alt="En Twitch-side der Høyskolen Kristianias annonse ligger nederst i sendingen, med kommandoen !kristiania under og svaret i chatten"
                width={1280}
                height={720}
                loading="eager"
                className="block w-full h-auto"
              />
              {steps.map((s, i) => (
                <span key={s.t} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-hidden="true">
                  <Numeral n={i + 1} className="ring-2 ring-white" />
                </span>
              ))}
            </div>
            <figcaption className="mt-3 text-sm text-muted-foreground">
              Eksempel: Høyskolen Kristiania hos en norsk streamer
            </figcaption>
          </figure>
          <ol className="list-none m-0 p-0 grid gap-6">
            {steps.map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <Numeral n={i + 1} className="shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base lg:text-lg font-semibold text-foreground leading-snug">{s.t}</h2>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── HVA GJØR VI ── */}
      <section className="border-t border-border">
        <div className={`${wrap} py-16 lg:py-24 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-20 items-start`}>
          <div>
            <h2 className={h2}>Hva gjør Beta Ads?</h2>
            <p className={lead}>
              Vi er et norsk byrå som bare jobber med reklame i direktesendinger. Dere tar tre valg, og vi gjør resten.
            </p>
            <div className="mt-8">
              <BookButton />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-10">
            <TaskList title="Dere" items={you} />
            <TaskList title="Vi" items={we} />
          </div>
        </div>
      </section>

      {/* ── HVEM SENDER ── */}
      <section className="border-t border-border">
        <div className={`${wrap} py-16 lg:py-24`}>
          <h2 className={h2}>Hvem sender på Twitch i Norge?</h2>
          <p className={lead}>
            Det sendes rundt 504 000 timer på norsk i året. Noen spiller, andre prater, trener eller reiser. Her er seks av navnene.
          </p>
          <ul className="list-none m-0 p-0 mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-8 lg:gap-x-6">
            {streamers.map(([handle, name, followers]) => (
              <li key={handle}>
                <Link to={`/streamere/${handle}`} className="group block">
                  <img
                    src={`/lovable-uploads/creators/sm/${handle}.jpg`}
                    alt={name}
                    loading="lazy"
                    width={300}
                    height={300}
                    className="block w-full aspect-square object-cover rounded-2xl bg-muted"
                  />
                  <h3 className="mt-3 text-base font-semibold text-foreground group-hover:underline underline-offset-4">{name}</h3>
                  <p className="text-sm text-muted-foreground">{followers}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
            <Link to="/blog/norske-twitch-streamere-2026" className={textLink}>
              Flere norske streamere <ArrowRight size={14} />
            </Link>
            <p className="text-xs text-muted-foreground max-w-xl">
              Et utvalg, ikke streamere vi representerer. Timer: SullyGnome, juli 2026. Følgere: Twitch.
            </p>
          </div>
        </div>
      </section>

      {/* ── HVEM SER PÅ, OG HVOR MANGE ── */}
      <section className="border-t border-border">
        <div className={`${wrap} py-16 lg:py-24 grid lg:grid-cols-2 gap-16 lg:gap-20 items-start`}>
          <div>
            <h2 className={h2}>Hvem ser på?</h2>
            <p className={lead}>
              Da Norstat annonserte med oss, var 76 av 100 seere mellom 18 og 24 år. Fordelingen varierer fra streamer til streamer.
            </p>
            <svg viewBox="0 0 400 200" className="mt-8 block w-full max-w-md h-auto text-foreground" role="img" aria-label="76 av 100 seere var mellom 18 og 24 år">
              {Array.from({ length: 100 }, (_, i) => (
                <g key={i} transform={`translate(${(i % 20) * 20 + 10} ${Math.floor(i / 20) * 40 + 9})`} fill="currentColor" opacity={i < 76 ? 1 : 0.2}>
                  <circle r="5" />
                  <path d="M-7 21v-7a7 7 0 0 1 14 0v7z" />
                </g>
              ))}
            </svg>
            <Link to="/case-study/norstat" className={`${textLink} mt-8`}>
              Se Norstat-kampanjen <ArrowRight size={14} />
            </Link>
          </div>
          <div>
            <h2 className={h2}>Hvor mange ser annonsen?</h2>
            <p className={lead}>Visninger i sju norske kampanjer vi har kjørt.</p>
            <ul className="list-none m-0 p-0 mt-8">
              {campaigns.map((c) => (
                <li key={c.brand}>
                  <Link to={c.to} className="group grid grid-cols-[72px_minmax(0,1fr)_78px] sm:grid-cols-[96px_minmax(0,1fr)_84px] items-center gap-4 py-3" aria-label={`${c.brand}: ${c.label} visninger`}>
                    <img
                      src={c.logo}
                      alt=""
                      loading="lazy"
                      className="max-h-6 max-w-full w-auto object-contain [filter:brightness(0)] dark:[filter:brightness(0)_invert(1)]"
                    />
                    <span className="h-3 rounded-full bg-muted overflow-hidden">
                      <span className="block h-full rounded-full bg-foreground" style={{ width: `${(c.views / 800185) * 100}%` }} />
                    </span>
                    <span className="text-sm font-semibold text-foreground tabular-nums text-right group-hover:underline underline-offset-4">{c.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── TRE MÅTER ── */}
      <section className="border-t border-border">
        <div className={`${wrap} py-16 lg:py-24`}>
          <h2 className={`${h2} mb-3`}>Hvilke måter kan du annonsere på Twitch?</h2>
          <p className="flex items-center gap-2 text-sm text-muted-foreground mb-10 lg:mb-12">
            <span className="w-3 h-3 rounded-sm bg-signal" aria-hidden="true" /> Rødt er annonsen
          </p>
          <div className="grid md:grid-cols-3 gap-10 lg:gap-12">
            {waysToBuy.map(({ title, body, price, link, draw: Draw }) => (
              <div key={title} className="flex flex-col">
                <Draw />
                <h3 className="mt-6 text-lg font-semibold text-foreground tracking-tight mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{body}</p>
                <p className="text-sm font-medium text-foreground mb-4">{price}</p>
                <Link to={link[0]} className={`${textLink} mt-auto`}>
                  {link[1]} <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRIS ── */}
      <section className="border-t border-border">
        <div className={`${wrap} py-16 lg:py-24 grid lg:grid-cols-2 gap-10 lg:gap-20 items-end`}>
          <div>
            <h2 className={h2}>Hva koster det?</h2>
            <p className="mt-4 text-5xl md:text-7xl font-bold tracking-tight text-foreground">Fra 100 000 kr</p>
          </div>
          <div>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-xl">
              Det blir 100 til 300 kr per 1 000 visninger. Du betaler bare for visninger som faktisk ble spilt av.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
              {([["Twitch", TwitchMark], ["YouTube", YouTubeMark], ["Kick", KickMark]] as [string, React.FC][]).map(([name, Mark]) => (
                <span key={name} className="flex items-center gap-2.5 text-sm font-medium text-foreground [&_svg]:w-6 [&_svg]:h-6">
                  <Mark /> {name}
                </span>
              ))}
            </div>
            <Link to="/twitch-annonsering-pris" className={`${textLink} mt-8`}>
              Slik settes prisen <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SPØRSMÅL ── */}
      <section className="border-t border-border">
        <div className={`${wrap} py-16 lg:py-24 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-10 lg:gap-20 items-start`}>
          <div>
            <h2 className={h2}>Vanlige spørsmål</h2>
            <ul className="list-none m-0 p-0 mt-8 hidden lg:grid gap-4">
              {reading.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className={textLink}>
                    {label} <ArrowRight size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            {faqs.map(({ q, a }) => (
              <details key={q} className="group border-b border-border first:border-t">
                <summary className="flex items-center justify-between py-5 cursor-pointer text-base font-medium text-foreground select-none list-none">
                  {q}
                  <ArrowRight className="w-4 h-4 shrink-0 ml-4 transition-transform group-open:rotate-90 text-muted-foreground" />
                </summary>
                <p className="pb-5 text-sm text-muted-foreground leading-relaxed max-w-2xl">{a}</p>
              </details>
            ))}
            <ul className="list-none m-0 p-0 mt-8 grid gap-4 lg:hidden">
              {reading.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className={textLink}>
                    {label} <ArrowRight size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── BOOK ── */}
      <section className={`${wrap} pb-20 lg:pb-28`}>
        <div className="rounded-3xl bg-foreground text-background overflow-hidden grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-end">
          <div className="p-8 md:p-14 self-center">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-tight leading-[1.1] mb-4">
              Passer Twitch for dere?
            </h2>
            <p className="text-base opacity-70 leading-relaxed max-w-md mb-8">
              Bruk 30 minutter med oss på mål, målgruppe og budsjett. Vi sier fra hvis en annen kanal er bedre.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <BookButton inverted />
              <Link to="/contact" className="text-sm font-medium underline-offset-4 hover:underline">
                Skriv til oss
              </Link>
            </div>
          </div>
          <img
            src="/lovable-uploads/beta-mascot-cut-cool.webp"
            alt="Beta, maskoten til Beta Ads"
            loading="lazy"
            className="block h-64 md:h-[360px] w-auto mx-auto object-contain object-bottom"
          />
        </div>
      </section>
    </div>
);

export default Norge;
