import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Clapperboard, PenTool, RotateCcw, Users } from "lucide-react";
import { SEO } from "@/components/SEO";
import { LazyVideo } from "@/components/home/LazyVideo";
import { KickMark, TwitchMark, YouTubeMark } from "@/components/home-final/marks";

/**
 * Norwegian landing page and hreflang twin of the homepage. It shows the
 * product before it explains it: a real campaign in the hero, the Samsung wall,
 * then every Norwegian campaign with a frame from the stream. Red marks the ad,
 * and only the ad, in the hero and in the three drawings.
 */

const BOOKING = "https://calendar.app.google/coW5NLQJtLxfRer19";

const logos = [
  ["Samsung", "/lovable-uploads/logo-samsung.png"],
  ["Shure", "/lovable-uploads/logo-shure.png"],
  ["Komplett", "/lovable-uploads/logo-komplett.png"],
  ["Høyskolen Kristiania", "/lovable-uploads/logo-kristiania-mark.svg"],
  ["NKI", "/lovable-uploads/logo-nki.svg"],
  ["Gokstad Akademiet", "/lovable-uploads/logo-gokstad.webp"],
  ["Saily", "/lovable-uploads/logo-saily.png"],
];

/* Headline results as published on each case page. */
const campaigns: { brand: string; to: string; result: string; img: string; video?: string }[] = [
  { brand: "Høyskolen Kristiania", to: "/case-study/kristiania", result: "599 252 visninger", img: "/home/gal-kristiania.webp", video: "/home/gal-kristiania.mp4" },
  { brand: "NKI", to: "/case-study/nki", result: "220 003 visninger", img: "/home/gal-nki.webp", video: "/home/gal-nki.mp4" },
  { brand: "Shure", to: "/case-study/shure", result: "182 554 visninger", img: "/lovable-uploads/home-case-shure.webp" },
  { brand: "Komplett", to: "/case-study/komplett", result: "151 278 visninger", img: "/home/komplett-stream.webp", video: "/home/komplett-stream.mp4" },
  { brand: "Saily", to: "/case-study/saily", result: "102 794 visninger", img: "/lovable-uploads/home-case-saily.webp" },
  { brand: "Gokstad Akademiet", to: "/case-study/gokstad", result: "Over 100 000 visninger", img: "/home/gal-gokstad.webp", video: "/home/gal-gokstad.mp4" },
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

const included = [
  { icon: Users, t: "Streamerne", d: "Vi finner dem ut fra land, språk og spill. Du godkjenner listen." },
  { icon: PenTool, t: "Annonsen", d: "Vi designer og animerer den. Du godkjenner før den går ut." },
  { icon: Clapperboard, t: "Beviset", d: "Hver visning tas opp som et klipp." },
  { icon: BarChart3, t: "Rapporten", d: "Visninger, klikk og klikkrate per streamer, mens kampanjen går." },
  { icon: RotateCcw, t: "Pengene tilbake", d: "Du får igjen for visninger som ikke blir levert." },
];

const reading: [string, string][] = [
  ["/blog/twitch-annonsering-norge-guide", "Guide til Twitch-annonsering i Norge"],
  ["/twitch-byra-norge", "Slik velger du Twitch-byrå"],
  ["/ordbok", "Ordbok for livestream-annonsering"],
];

const wrap = "max-w-7xl mx-auto px-6 lg:px-12";
const h2 = "text-3xl md:text-4xl lg:text-5xl font-light tracking-tight text-foreground leading-[1.1]";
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
        title="Twitch-byrå og Twitch-annonsering i Norge | Beta Ads"
        description="Twitch-annonsering for norske merkevarer. Samsung, Shure, Komplett og NKI har kjørt kampanjer via Beta Ads, med streamere fra 39 000+ i Streamer Explorer."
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
            name: "Twitch-annonsering i Norge - Beta Ads",
            description:
              "Norsk markeds-landingsside for native Twitch-annonsering. Verifiserte kampanjer for Samsung, Shure, Komplett, Kristiania og NKI.",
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

      {/* ── TOPP: en ekte kampanje ── */}
      <section className={`${wrap} pt-28 lg:pt-36 pb-14 lg:pb-20`}>
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14 items-center">
          <div>
            <h1 className="text-[2.1rem] sm:text-5xl xl:text-[3.3rem] font-bold leading-[1.06] tracking-tight text-foreground mb-5">
              <span className="whitespace-nowrap">Twitch-annonsering</span>{" "}
              <span className="hl">for norske merkevarer.</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-md">
              Annonsen ligger i bildet mens streameren sender. Seerne kan ikke hoppe over den.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <BookButton />
              <Link to="/twitch-annonsering-pris" className={textLink}>
                Fra 100 000 kr <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <figure className="m-0">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-muted">
              <LazyVideo
                src="/home/samsung-s25-stream-loop.mp4"
                poster="/home/samsung-s25-stream-loop-1280.webp"
                label="Samsung-annonse nede til venstre i en norsk Twitch-sending"
                className="w-full h-full object-cover"
              />
              <div className="absolute left-[4%] top-[55%] w-[24%] h-[38%] rounded-lg border-2 border-signal pointer-events-none" aria-hidden="true">
                <span className="absolute left-[-2px] bottom-full mb-1.5 rounded-md bg-signal px-2 py-0.5 text-xs font-semibold text-white">
                  Annonsen
                </span>
              </div>
            </div>
            <figcaption className="mt-3 text-sm text-muted-foreground">
              Samsung Galaxy S25 Ultra i en norsk sending
            </figcaption>
          </figure>
        </div>
        <ul className="list-none m-0 p-0 mt-14 lg:mt-20 grid grid-cols-4 lg:grid-cols-7 gap-x-6 gap-y-8 items-center">
          {logos.map(([name, src]) => (
            <li key={name} className="flex justify-center lg:justify-start">
              <img
                src={src}
                alt={name}
                className="max-h-5 lg:max-h-7 max-w-[64px] lg:max-w-[84px] w-auto object-contain opacity-70 [filter:brightness(0)] dark:[filter:brightness(0)_invert(1)]"
              />
            </li>
          ))}
        </ul>
      </section>

      {/* ── SAMSUNG ── */}
      <section className={`${wrap} py-14 lg:py-20`}>
        <Link to="/case-study/samsung" className="group dark block rounded-3xl overflow-hidden bg-card">
          <LazyVideo
            src="/home/samsung-s25-wall-loop.mp4"
            poster="/home/samsung-s25-wall-loop-1280.webp"
            label="25 norske sendinger med Samsung-annonsen samtidig"
            className="block w-full aspect-video lg:aspect-[2/1] object-cover"
          />
          <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="text-2xl md:text-4xl font-light tracking-tight text-foreground leading-[1.1]">
                Samsung, i mange sendinger samtidig
              </h2>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-foreground group-hover:gap-3 transition-all">
                Se hele kampanjen <ArrowRight size={14} />
              </span>
            </div>
            <dl className="m-0 flex gap-8 md:gap-12 shrink-0">
              {[["800 185", "fullførte visninger"], ["71", "streamerplasser"]].map(([v, l]) => (
                <div key={l} className="flex flex-col-reverse">
                  <dt className="text-sm text-muted-foreground">{l}</dt>
                  <dd className="m-0 text-3xl md:text-5xl font-bold tracking-tight text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Link>
      </section>

      {/* ── KAMPANJENE ── */}
      <section className={`${wrap} py-14 lg:py-20`}>
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <h2 className={h2}>Seks andre kampanjer i Norge</h2>
          <Link to="/case-studies" className={textLink}>
            Alle kampanjer <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8 lg:gap-x-6 lg:gap-y-10">
          {campaigns.map((c) => (
            <Link key={c.brand} to={c.to} className="group block">
              <div className="aspect-video rounded-xl lg:rounded-2xl overflow-hidden bg-muted">
                {c.video ? (
                  <LazyVideo src={c.video} poster={c.img} label={`${c.brand} i en sending`} className="w-full h-full object-cover" />
                ) : (
                  <img src={c.img} alt={`${c.brand} i en sending`} loading="lazy" width={1280} height={720} className="w-full h-full object-cover" />
                )}
              </div>
              <h3 className="mt-3 text-base font-semibold text-foreground group-hover:underline underline-offset-4">{c.brand}</h3>
              <p className="text-sm text-muted-foreground">{c.result}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── TRE MÅTER ── */}
      <section className="border-t border-border">
        <div className={`${wrap} py-16 lg:py-24`}>
          <h2 className={`${h2} mb-3`}>Tre måter å annonsere på Twitch</h2>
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
        <div className={`${wrap} py-16 lg:py-24 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-12 lg:gap-20 items-start`}>
          <div>
            <h2 className={h2}>En kampanje starter på</h2>
            <p className="mt-2 text-5xl md:text-7xl font-bold tracking-tight text-foreground">100 000 kr</p>
            <p className="mt-5 text-base text-muted-foreground leading-relaxed max-w-md">
              Det blir 100 til 300 kr per 1 000 visninger, og du betaler bare for dem som faktisk ble spilt av.
            </p>
            <ul className="list-none m-0 p-0 mt-8 flex flex-wrap gap-x-7 gap-y-4">
              {([["Twitch", TwitchMark], ["YouTube", YouTubeMark], ["Kick", KickMark]] as [string, React.FC][]).map(([name, Mark]) => (
                <li key={name} className="flex items-center gap-2.5 text-sm font-medium text-foreground [&_svg]:w-6 [&_svg]:h-6">
                  <Mark /> {name}
                </li>
              ))}
            </ul>
          </div>
          <ul className="list-none m-0 p-0">
            {included.map(({ icon: Icon, t, d }) => (
              <li key={t} className="flex gap-5 py-5 border-b border-border first:pt-0 last:border-b-0">
                <Icon className="w-6 h-6 shrink-0 text-foreground" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <h3 className="text-base font-semibold text-foreground">{t}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{d}</p>
                </div>
              </li>
            ))}
          </ul>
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
