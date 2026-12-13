import React from "react";
import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { SALES_MAIL, W, kicker, h2, GhostBtn, GhostLink, Faq, faqLd } from "@/components/working/shared";

/* English, Nordic sibling of /beste-twitch-byra-norge, answering "Twitch advertising
   companies in the Nordics". Same rules:
     - grouped by what the buyer needs, alphabetical inside each group, never ranked;
     - every fact about another company comes from its own site, with the URL;
     - "Not published" / "Not mentioned" when the page we checked does not say;
   Update CHECKED only after re-reading every source. */

const CHECKED = "2026-12-10";
const PATH = "/twitch-advertising-companies-nordics";
const PAGE_URL = `https://beta-ads.no${PATH}`;
const TITLE = "Twitch Advertising Companies in the Nordics 2026 | Beta Ads";
const HEADLINE = "Twitch advertising companies in the Nordics 2026";
const DESCRIPTION =
  "Which companies can run Twitch advertising in Norway, Sweden, Denmark and Finland, grouped by what you need to buy. Every fact is sourced.";

type Company = {
  name: string;
  url: string;
  base: string;
  does: string;
  twitch: string;
  pricing: string;
  fits: string;
  source: [string, string];
};

const groups: { id: string; title: string; intro: string; short: string; companies: Company[] }[] = [
  {
    id: "twitch-ads",
    title: "You want Twitch's own ads",
    short: "Twitch's own ads",
    intro: "Video and display ads sold by Twitch, bought from Amazon or through an agency.",
    companies: [
      {
        name: "Amazon Ads",
        url: "https://advertising.amazon.com/",
        base: "Global. Amazon owns Twitch.",
        does: "Sells Twitch's own video and display ads, as managed service or self-service.",
        twitch: "Yes, sells Twitch's ad space.",
        pricing: "Mentions a minimum spend for its high-impact campaigns, without the amount.",
        fits: "Brands that already buy through Amazon and want Twitch in the same plan.",
        source: ["Amazon Ads: Twitch ads guide", "https://advertising.amazon.com/library/guides/twitch-ads"],
      },
      {
        name: "Forevr",
        url: "https://forevr.gg/",
        base: "Frederiksberg, Denmark.",
        does: "Gaming agency for strategy, content production and paid media.",
        twitch: "Yes. Lists Twitch ads and programmatic display ads, and produces Twitch streams.",
        pricing: "Not published.",
        fits: "Brands that want one agency for a gaming strategy, the content and the media.",
        source: ["Forevr: services", "https://forevr.gg/our-services/"],
      },
      {
        name: "M51",
        url: "https://m51.no/",
        base: "Norway.",
        does: "Digital agency for search, ads and content that also plans and buys Twitch.",
        twitch: "Yes. Programmatic buying through Amazon DSP, direct premium placements and streamer collaborations.",
        pricing: "Mainly CPM. No rate published.",
        fits: "Norwegian advertisers that want Twitch bought together with search and social.",
        source: ["M51: Twitch Ads", "https://m51.no/tjenester/mediekjop/twitch-ads/"],
      },
    ],
  },
  {
    id: "inside-streams",
    title: "You want one ad inside many streams",
    short: "Ads inside many streams",
    intro: "The ad appears inside the broadcast itself, across many creators in one campaign, without a deal with each streamer.",
    companies: [
      {
        name: "Beta Ads",
        url: "https://beta-ads.no/",
        base: "Oslo, Norway. Sells in Norway, Sweden, Denmark and Finland.",
        does: "Animated ads inside live streams on Twitch, YouTube and Kick, with a chat command that gives viewers the link.",
        twitch: "Yes, the main channel.",
        pricing: "From 100,000 NOK per campaign. Priced per 1,000 views that fully played.",
        fits: "Brands that want to reach many Nordic gaming viewers and pay for views that played. We publish this page.",
        source: ["Beta Ads: pricing", "https://beta-ads.no/pricing"],
      },
      {
        name: "inStreamly",
        url: "https://instreamly.com/",
        base: "Not stated on the page we checked.",
        does: "Contextual campaigns inside live streams, across thousands of creators.",
        twitch: "Yes. A client quote describes a campaign across Twitch and YouTube streams.",
        pricing: "Typically cost per view. No rate published.",
        fits: "Brands that run the same stream campaign in many countries.",
        source: ["inStreamly: for brands", "https://instreamly.com/brands/"],
      },
    ],
  },
  {
    id: "selected-streamers",
    title: "You want selected streamers",
    short: "Selected streamers",
    intro: "Campaigns where chosen streamers play, show or talk about what you sell.",
    companies: [
      {
        name: "Assembly",
        url: "https://assembly.org/en/business",
        base: "Finland.",
        does: "Influencer marketing with Finnish gaming influencers and livestreamers.",
        twitch: "Yes, on Twitch and YouTube.",
        pricing: "Not published.",
        fits: "Brands that want the Finnish gaming audience.",
        source: ["Assembly: live stream marketing", "https://assembly.org/en/business/live-stream-marketing"],
      },
      {
        name: "Wehype",
        url: "https://www.wehype.com/",
        base: "Uppsala and Stockholm, Sweden.",
        does: "Creator marketing for games, on Twitch, YouTube, TikTok, Instagram and X.",
        twitch: "Yes, with an official Twitch integration for games.",
        pricing: "Not published.",
        fits: "Game publishers that launch or grow a game.",
        source: ["Wehype", "https://www.wehype.com/"],
      },
    ],
  },
  {
    id: "management",
    title: "You want one specific creator",
    short: "One specific creator",
    intro: "A talent manager negotiates on behalf of the creators they represent.",
    companies: [
      {
        name: "NOT Management",
        url: "https://notmanagement.no/",
        base: "Norway.",
        does: "Talent management for gaming and tech creators, including creators based in Norway and Sweden.",
        twitch: "Not mentioned as a service on the page we checked.",
        pricing: "Not published.",
        fits: "Brands that already know which creator they want.",
        source: ["NOT Management", "https://notmanagement.no/"],
      },
    ],
  },
  {
    id: "gaming-agencies",
    title: "You want gaming, but not necessarily Twitch",
    short: "Gaming beyond Twitch",
    intro: "Gaming agencies that turn up in the same searches. None of them mentions Twitch on the page we checked, so ask first.",
    companies: [
      {
        name: "AtPlay",
        url: "https://www.atplay.no/",
        base: "Norway. Covers the Nordics.",
        does: "Game marketing aimed at players across the Nordics.",
        twitch: "Not mentioned.",
        pricing: "Not published.",
        fits: "Brands that want to reach people while they play.",
        source: ["AtPlay", "https://www.atplay.no/"],
      },
      {
        name: "Frame",
        url: "https://frame.gl/",
        base: "Segeltorp, Sweden.",
        does: "Strategic and creative agency for brands in gaming and esports.",
        twitch: "Not mentioned.",
        pricing: "Not published.",
        fits: "Brands that need the idea and the creative work.",
        source: ["Frame", "https://frame.gl/"],
      },
      {
        name: "GameInfluencer",
        url: "https://www.gameinfluencer.com/",
        base: "Munich, Germany.",
        does: "Global gaming influencer campaigns, creator programs and performance marketing.",
        twitch: "Not mentioned.",
        pricing: "Not published.",
        fits: "Brands that run creators in many countries at once.",
        source: ["GameInfluencer", "https://www.gameinfluencer.com/"],
      },
    ],
  },
];

const all = groups.flatMap((g) => g.companies);

const questions: [string, string][] = [
  ["What counts as a view?", "An ad that started, an ad that played to the end and the number of people in the stream are three different numbers. Ask which one is on the invoice."],
  ["Which country are the viewers in?", "A Nordic streamer can have most viewers elsewhere. Ask for the audience by country, not the streamer's nationality."],
  ["What happens if you deliver less?", "Ask whether undelivered views are refunded, rebooked or lost, and get it in the contract."],
  ["Can I see every stream afterwards?", "Ask for a report per stream, with the date, the views and the clicks, and footage of the ad."],
  ["Who approves the streamers?", "Ask which games and creators are blocked for your brand, and whether you can say no before launch."],
];

const faqs: { q: string; a: string }[] = [
  {
    q: "Which companies offer Twitch advertising in the Nordics?",
    a: "Amazon Ads sells Twitch's own ads, and Forevr in Denmark and M51 in Norway buy Twitch ads for brands. Beta Ads in Norway and inStreamly place ads inside many live streams at once. Assembly in Finland and Wehype in Sweden run campaigns with selected streamers.",
  },
  {
    q: "Which Twitch advertising company is best?",
    a: "It depends on what you need. Use Amazon Ads or a media agency for Twitch's own video and display ads. Use Beta Ads or inStreamly for one ad across many streams. Use Wehype or Assembly when chosen streamers should present the product. Use a manager when you already know which creator you want.",
  },
  {
    q: "How much does Twitch advertising cost in the Nordics?",
    a: "Most of these companies do not publish prices. Beta Ads starts at 100,000 NOK per campaign and charges per 1,000 views that fully played. M51 says Twitch is mainly bought on CPM, and inStreamly says it typically charges per view.",
  },
  {
    q: "What is the difference between Twitch ads and ads inside a stream?",
    a: "Twitch's own ads are sold by Amazon and run as video or display ads on Twitch. An ad inside a stream is part of the streamer's broadcast, so it is on screen while the content continues.",
  },
  {
    q: "How was this overview made?",
    a: "Beta Ads made it and is one of the companies in it. Facts about the others come from their own websites and are linked. What we could not find on the page we checked is marked as not published, not mentioned or not stated. Who each company fits is our own reading. The list is alphabetical within each group and is not a ranking.",
  },
  {
    q: "Something is wrong or missing. What do I do?",
    a: "Email sales@beta-ads.no with a source and we will correct it.",
  },
];

const checkedText = new Date(`${CHECKED}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const ext = { target: "_blank", rel: "nofollow noopener noreferrer" } as const;
/** Our own pages are ordinary links; only other companies get nofollow and a new tab. */
const linkProps = (url: string) => (url.startsWith("https://beta-ads.no") ? {} : ext);

const Card: React.FC<{ c: Company }> = ({ c }) => (
  <article className="rounded-[12px] border border-border p-6 md:p-7">
    <h3 className="m-0 text-xl font-semibold tracking-tight">
      <a href={c.url} {...linkProps(c.url)} className="hover:underline underline-offset-2">{c.name}</a>
    </h3>
    <p className="mt-1 mb-0 text-[13px] text-muted-foreground">{c.base}</p>
    <p className="mt-4 mb-0 text-[15px] leading-relaxed">{c.does}</p>
    <dl className="mt-5 m-0 grid gap-3 text-[14.5px] leading-relaxed">
      {([["Twitch", c.twitch], ["Pricing", c.pricing], ["Fits", c.fits]] as const).map(([k, v]) => (
        <div key={k} className="grid grid-cols-[72px_minmax(0,1fr)] gap-3">
          <dt className="font-semibold">{k}</dt>
          <dd className="m-0 text-muted-foreground">{v}</dd>
        </div>
      ))}
    </dl>
    <p className="mt-5 mb-0 text-xs text-muted-foreground">
      Source: <a href={c.source[1]} {...linkProps(c.source[1])} className="underline underline-offset-2">{c.source[0]}</a>
    </p>
  </article>
);

const TwitchCompaniesNordics: React.FC = () => (
  <>
    <SEO
      title={TITLE}
      description={DESCRIPTION}
      canonical={PATH}
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: HEADLINE,
          inLanguage: "en",
          dateModified: CHECKED,
          mainEntityOfPage: PAGE_URL,
          author: { "@id": "https://beta-ads.no/#organization" },
          publisher: { "@id": "https://beta-ads.no/#organization" },
        },
        {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: HEADLINE,
          itemListOrder: "https://schema.org/ItemListUnordered",
          numberOfItems: all.length,
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Organization", name: c.name, url: c.url } })),
        },
        faqLd(faqs),
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://beta-ads.no/" },
            { "@type": "ListItem", position: 2, name: "Twitch advertising companies in the Nordics", item: PAGE_URL },
          ],
        },
      ]}
    />

    <div className="min-h-screen bg-background text-foreground">
      <header className={`${W} pt-28 md:pt-36 pb-12 md:pb-16`}>
        <nav aria-label="Breadcrumb" className="mb-6 text-[13px] text-muted-foreground">
          <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-2">
            <li><Link to="/" className="hover:text-foreground transition-colors">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground">Twitch advertising companies in the Nordics</li>
          </ol>
        </nav>
        <div className={`${kicker} mb-5`}>Overview · Checked {checkedText}</div>
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 lg:gap-16 items-end">
          <h1 className="text-[2.4rem] leading-[1.04] sm:text-6xl lg:text-[4.2rem] font-bold tracking-[-0.03em] m-0">
            Twitch advertising companies <span className="hl">in the Nordics</span>
          </h1>
          <div>
            <p className="m-0 text-lg text-muted-foreground leading-relaxed">
              The right company depends on what you want to buy: Twitch's own ads, one ad inside many streams, or a
              campaign with selected streamers. Here is who does what in Norway, Sweden, Denmark and Finland.
            </p>
            <p className="mt-4 mb-0 text-[14px] leading-relaxed text-muted-foreground">
              <b className="text-foreground font-semibold">Made by Beta Ads,</b> one of the companies listed. Facts about
              the others come from their own sites, with links. Alphabetical within each group, not ranked.
            </p>
          </div>
        </div>
      </header>

      <section className="border-t border-border py-16 md:py-20" aria-labelledby="at-a-glance">
        <div className={W}>
          <h2 id="at-a-glance" className={h2}>At a glance</h2>
          <div className="mt-8 overflow-x-auto" tabIndex={0} role="region" aria-labelledby="at-a-glance">
            <table className="w-full min-w-[760px] border-collapse text-left text-[14.5px] leading-relaxed">
              <thead>
                <tr className="border-b border-border">
                  {["Company", "Best when you want", "Based in", "Twitch on its site", "Pricing"].map((t) => (
                    <th key={t} scope="col" className="py-3 pr-5 font-semibold">{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {groups.flatMap((g) => g.companies.map((c) => (
                  <tr key={c.name} className="border-b border-border align-top">
                    <th scope="row" className="py-3.5 pr-5 font-semibold whitespace-nowrap"><a href={`#${g.id}`} className="hover:underline underline-offset-2">{c.name}</a></th>
                    <td className="py-3.5 pr-5 text-muted-foreground">{g.short}</td>
                    <td className="py-3.5 pr-5 text-muted-foreground">{c.base}</td>
                    <td className="py-3.5 pr-5 text-muted-foreground">{c.twitch.startsWith("Yes") ? "Yes" : "Not mentioned"}</td>
                    <td className="py-3.5 text-muted-foreground">{c.pricing}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {groups.map((g) => (
        <section key={g.id} id={g.id} className="scroll-mt-20 border-t border-border py-16 md:py-20">
          <div className={W}>
            <h2 className={h2}>{g.title}</h2>
            <p className="mt-4 mb-0 max-w-2xl text-muted-foreground leading-relaxed">{g.intro}</p>
            <div className="mt-8 grid md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5 items-start">
              {g.companies.map((c) => <Card key={c.name} c={c} />)}
            </div>
          </div>
        </section>
      ))}

      <section className="border-t border-border py-16 md:py-24">
        <div className={`${W} grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16`}>
          <h2 className={h2}>Five questions to ask before you buy</h2>
          <dl className="m-0 border-t border-border">
            {questions.map(([q, a]) => (
              <div key={q} className="border-b border-border py-5">
                <dt className="text-[17px] font-semibold tracking-tight">{q}</dt>
                <dd className="m-0 mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Faq title="Questions about Twitch advertising companies" faqs={faqs} />

      <section className="border-t border-border py-16 md:py-24">
        <div className={`${W} flex flex-col md:flex-row md:items-end md:justify-between gap-8`}>
          <div className="max-w-2xl">
            <h2 className={h2}>Want to see how we do it?</h2>
            <p className="mt-4 mb-0 text-muted-foreground leading-relaxed">
              Tell us what you need to achieve. If another company on this list fits better, we will say so.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/demo" data-cta="book" className="inline-flex items-center h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">Book a demo</Link>
            <GhostLink to="/pricing">See pricing</GhostLink>
            <GhostBtn href={SALES_MAIL} cta="email">sales@beta-ads.no</GhostBtn>
          </div>
        </div>
      </section>
    </div>
  </>
);

export default TwitchCompaniesNordics;
