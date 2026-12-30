#!/usr/bin/env node
/**
 * Full-site static HTML shell generator.
 *
 * Why this exists: the site is a Vite SPA. Without this script, every URL
 * serves the same dist/index.html with the default title/description/canonical
 * from the static shell — so Googlebot's first-pass crawl sees 100+ URLs with
 * identical metadata. React's <SEO> component fixes this after JS hydration,
 * but the initial crawl signals are what rank the page.
 *
 * What it does: after `vite build`, walk every known route and write a
 * per-path dist/<route>/index.html with:
 *   • correct <title>
 *   • correct <meta name="description">
 *   • correct <link rel="canonical">
 *   • correct og:title / og:description / og:url / og:locale
 *   • correct <html lang> per locale
 *   • correct hreflang alternates per locale (self-ref + cluster siblings)
 *
 * Runs in ~500ms for 120+ routes — plain Node, no Puppeteer, no Chromium.
 * Supersedes the older inject-locale-html.mjs (hreflang-only injector).
 *
 * Routes come from three sources:
 *   1. STATIC_PAGES — hand-maintained list of page routes + SEO copy
 *   2. CASE_STUDIES — hand-maintained list mirroring src/pages/CaseStudy*.tsx
 *   3. blog posts — parsed from src/data/blogPosts.ts (regex, locale-aware)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const BASE_URL = "https://beta-ads.no";
// Build date used as dateModified on all generated schemas — reflects the most
// recent deploy (which is when content + schema changes actually go live).
const BUILD_DATE = new Date().toISOString().split("T")[0];

const OG_LOCALES = {
  en: "en_US",
  no: "nb_NO",
  sv: "sv_SE",
  fi: "fi_FI",
};

// ---------------------------------------------------------------------------
// STATIC PAGES — hand-maintained. Must mirror the title/description each page
// passes to its <SEO> call in src/pages/*.tsx.
// ---------------------------------------------------------------------------
const STATIC_PAGES = [
  {
    route: "/",
    title: "Beta Ads | The platform for livestream ads",
    description:
      "Find streamers, launch animated brand overlays and read the report in one platform for Twitch, YouTube and Kick. Pay per 1,000 views that played.",
    locale: "en",
    alternates: [
      { hreflang: "en", href: "/" },
      { hreflang: "no", href: "/norge" },
      { hreflang: "x-default", href: "/" },
    ],
  },
  {
    route: "/norge",
    title: "Twitch i Norge: slik fungerer reklame i livestreams | Beta Ads",
    description:
      "Hva Twitch er, hvem som ser på i Norge, og hvordan en annonse havner i en direktesending. Med ekte kampanjer, priser fra 100 000 kr og svar på vanlige spørsmål.",
    locale: "no",
    alternates: [
      { hreflang: "no", href: "/norge" },
      { hreflang: "en", href: "/" },
      { hreflang: "x-default", href: "/" },
    ],
  },
  {
    route: "/streamers",
    title: "Earn from Your Stream | Beta Ads Streamer Program",
    description:
      "Get real brand deals on Twitch, YouTube & Kick. Accept offers you like, skip the rest. No minimum followers, no contracts. Join 39,000+ streamers.",
    locale: "en",
  },
  {
    route: "/blog",
    title: "Blog | Livestream Advertising Insights | Beta Ads",
    description:
      "Expert insights on Twitch advertising, Nordic streaming trends, influencer marketing and live commerce. Data-driven articles for brands and agencies.",
    locale: "en",
  },
  {
    route: "/contact",
    title: "Contact Beta Ads | Start a Livestream Campaign",
    description:
      "Talk to our team about running native overlay ads on Nordic Twitch, YouTube & Kick streams. We reply within one business day.",
    locale: "en",
  },
  {
    route: "/demo",
    title: "Book a Demo | Beta Ads Livestream Advertising",
    description:
      "See exactly how native overlay ads work on Twitch, YouTube and Kick. Book a 30-minute demo with our Nordic advertising team - free, no commitment.",
    locale: "en",
  },
  {
    route: "/twitch-advertising",
    title: "Twitch Advertising Agency: Norway and the Nordics | Beta Ads",
    description:
      "Beta Ads is a Norwegian Twitch advertising agency running native overlays with 39,000+ streamers in Streamer Explorer. Ads that bypass ad blockers.",
    locale: "en",
  },
  {
    route: "/youtube-advertising",
    title: "YouTube Live Advertising in the Nordics | Beta Ads",
    description:
      "Native overlay ads on YouTube Live streams in Norway, Sweden, Finland and Denmark. Reach gaming and lifestyle audiences with ads that bypass ad blockers.",
    locale: "en",
  },
  {
    route: "/kick-streamer-advertising",
    title: "Advertise Through Kick Streamers in the Nordics | Beta Ads",
    description:
      "Beta Ads places brands inside Nordic Kick streams, picked from 39,000+ creators in Streamer Explorer: native overlays, voice-triggered ads and polls.",
    locale: "en",
    image: "/lovable-uploads/og/kick-streamer-advertising-en.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-streamer-advertising" },
      { hreflang: "no", href: "/kick-streamer-annonsering" },
      { hreflang: "sv", href: "/kick-streamer-annonsering-sverige" },
      { hreflang: "da", href: "/kick-streamer-annoncering" },
      { hreflang: "fi", href: "/kick-streamer-mainonta" },
      { hreflang: "x-default", href: "/kick-streamer-advertising" },
    ],
  },
  {
    route: "/kick-streamer-annonsering",
    title: "Annonser gjennom Kick-strømmere i Norden | Beta Ads",
    description:
      "Beta Ads plasserer merkevarer i nordiske Kick-strømmer, med 39 000+ skapere i Streamer Explorer: native overlays, stemmestyrte annonser og avstemninger.",
    locale: "no",
    image: "/lovable-uploads/og/kick-streamer-advertising-no.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-streamer-advertising" },
      { hreflang: "no", href: "/kick-streamer-annonsering" },
      { hreflang: "sv", href: "/kick-streamer-annonsering-sverige" },
      { hreflang: "da", href: "/kick-streamer-annoncering" },
      { hreflang: "fi", href: "/kick-streamer-mainonta" },
      { hreflang: "x-default", href: "/kick-streamer-advertising" },
    ],
  },
  {
    route: "/kick-streamer-annonsering-sverige",
    title: "Annonsera genom Kick-streamers i Norden | Beta Ads",
    description:
      "Beta Ads placerar varumärken i nordiska Kick-streams, med över 39 000 kreatörer i Streamer Explorer: native overlays, röststyrda annonser och omröstningar.",
    locale: "sv",
    image: "/lovable-uploads/og/kick-streamer-advertising-sv.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-streamer-advertising" },
      { hreflang: "no", href: "/kick-streamer-annonsering" },
      { hreflang: "sv", href: "/kick-streamer-annonsering-sverige" },
      { hreflang: "da", href: "/kick-streamer-annoncering" },
      { hreflang: "fi", href: "/kick-streamer-mainonta" },
      { hreflang: "x-default", href: "/kick-streamer-advertising" },
    ],
  },
  {
    route: "/kick-streamer-annoncering",
    title: "Annoncer gennem Kick-streamere i Norden | Beta Ads",
    description:
      "Beta Ads placerer brands inde i nordiske Kick-streams, med 39.000+ creators i Streamer Explorer: native overlays, stemmestyrede annoncer og afstemninger.",
    locale: "da",
    image: "/lovable-uploads/og/kick-streamer-advertising-da.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-streamer-advertising" },
      { hreflang: "no", href: "/kick-streamer-annonsering" },
      { hreflang: "sv", href: "/kick-streamer-annonsering-sverige" },
      { hreflang: "da", href: "/kick-streamer-annoncering" },
      { hreflang: "fi", href: "/kick-streamer-mainonta" },
      { hreflang: "x-default", href: "/kick-streamer-advertising" },
    ],
  },
  {
    route: "/kick-streamer-mainonta",
    title: "Mainosta Kick-striimaajien kautta Pohjoismaissa | Beta Ads",
    description:
      "Beta Ads tuo brändit pohjoismaisiin Kick-lähetyksiin yli 39 000 tekijän Streamer Explorerista: native overlayt, ääniohjatut mainokset, äänestykset.",
    locale: "fi",
    image: "/lovable-uploads/og/kick-streamer-advertising-fi.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-streamer-advertising" },
      { hreflang: "no", href: "/kick-streamer-annonsering" },
      { hreflang: "sv", href: "/kick-streamer-annonsering-sverige" },
      { hreflang: "da", href: "/kick-streamer-annoncering" },
      { hreflang: "fi", href: "/kick-streamer-mainonta" },
      { hreflang: "x-default", href: "/kick-streamer-advertising" },
    ],
  },
  {
    // Kick cluster: five languages, one hreflang set. Copy in src/data/kickAds.ts.
    route: "/kick-advertising",
    title: "Kick Advertising in the Nordics: Formats, Prices | Beta Ads",
    description:
      "Kick's 2026 media kit says one in five Kick and Twitch hours in Northern Europe is watched on Kick. Formats, prices and how Beta Ads puts brands on Kick.",
    locale: "en",
    image: "/lovable-uploads/og/kick-advertising-en.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-advertising" },
      { hreflang: "no", href: "/kick-annonsering" },
      { hreflang: "sv", href: "/kick-annonsering-sverige" },
      { hreflang: "da", href: "/kick-annoncering" },
      { hreflang: "fi", href: "/kick-mainonta" },
      { hreflang: "x-default", href: "/kick-advertising" },
    ],
  },
  {
    // Kick cluster: five languages, one hreflang set. Copy in src/data/kickAds.ts.
    route: "/kick-annonsering",
    title: "Kick-annonsering i Norge: formater og pris | Beta Ads",
    description:
      "Kicks mediekit for 2026 sier at hver femte Kick- og Twitch-time i Nord-Europa ses på Kick. Formater, pris og hvordan Beta Ads plasserer merkevarer på Kick.",
    locale: "no",
    image: "/lovable-uploads/og/kick-advertising-no.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-advertising" },
      { hreflang: "no", href: "/kick-annonsering" },
      { hreflang: "sv", href: "/kick-annonsering-sverige" },
      { hreflang: "da", href: "/kick-annoncering" },
      { hreflang: "fi", href: "/kick-mainonta" },
      { hreflang: "x-default", href: "/kick-advertising" },
    ],
  },
  {
    // Kick cluster: five languages, one hreflang set. Copy in src/data/kickAds.ts.
    route: "/kick-annonsering-sverige",
    title: "Kick-annonsering i Sverige: format och pris | Beta Ads",
    description:
      "Kicks mediekit för 2026 säger att var femte Kick- och Twitch-timme i Nordeuropa ses på Kick. Format, pris och hur Beta Ads placerar varumärken på Kick.",
    locale: "sv",
    image: "/lovable-uploads/og/kick-advertising-sv.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-advertising" },
      { hreflang: "no", href: "/kick-annonsering" },
      { hreflang: "sv", href: "/kick-annonsering-sverige" },
      { hreflang: "da", href: "/kick-annoncering" },
      { hreflang: "fi", href: "/kick-mainonta" },
      { hreflang: "x-default", href: "/kick-advertising" },
    ],
  },
  {
    // Kick cluster: five languages, one hreflang set. Copy in src/data/kickAds.ts.
    route: "/kick-annoncering",
    title: "Kick-annoncering i Danmark: formater og pris | Beta Ads",
    description:
      "Kicks mediekit 2026 siger, at hver femte Kick- og Twitch-time i Nordeuropa ses på Kick. Formater, pris og hvordan Beta Ads placerer danske brands på Kick.",
    locale: "da",
    image: "/lovable-uploads/og/kick-advertising-da.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-advertising" },
      { hreflang: "no", href: "/kick-annonsering" },
      { hreflang: "sv", href: "/kick-annonsering-sverige" },
      { hreflang: "da", href: "/kick-annoncering" },
      { hreflang: "fi", href: "/kick-mainonta" },
      { hreflang: "x-default", href: "/kick-advertising" },
    ],
  },
  {
    // Kick cluster: five languages, one hreflang set. Copy in src/data/kickAds.ts.
    route: "/kick-mainonta",
    title: "Kick-mainonta Suomessa: formaatit ja hinta | Beta Ads",
    description:
      "Kickin mediakortin 2026 mukaan joka viides Kickin ja Twitchin katselutunti Pohjois-Euroopassa katsotaan Kickissä. Formaatit, hinta ja Beta Adsin malli.",
    locale: "fi",
    image: "/lovable-uploads/og/kick-advertising-fi.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    alternates: [
      { hreflang: "en", href: "/kick-advertising" },
      { hreflang: "no", href: "/kick-annonsering" },
      { hreflang: "sv", href: "/kick-annonsering-sverige" },
      { hreflang: "da", href: "/kick-annoncering" },
      { hreflang: "fi", href: "/kick-mainonta" },
      { hreflang: "x-default", href: "/kick-advertising" },
    ],
  },
  {
    route: "/about",
    title: "About Beta Ads: Livestream Advertising in the Nordics",
    description:
      "Beta Ads is a native advertising platform for Twitch, Kick and YouTube livestreams in the Nordics. Beta Agency AS, org.nr 933 303 136, Oslo, Norway.",
    locale: "en",
  },
  {
    route: "/case-studies",
    title: "Case Studies | Beta Ads",
    description:
      "Real campaign results from Samsung, Shure, Surfshark, Glorious, and more. Native Twitch overlay case studies with verified impressions and CTR.",
    locale: "en",
  },
  {
    route: "/press",
    title: "Press & Media Coverage | Beta Ads",
    description:
      "Beta Ads in the press. Featured in Kampanje, Kom24, Shifter and Nordic media on Twitch advertising, native overlay ads, and livestream marketing in Norway.",
    locale: "en",
  },
  {
    route: "/twitch-advertising-cost",
    title: "What Does Twitch Advertising Cost? | Beta Ads",
    description:
      "No platform publishes a Twitch ad rate card, not even Twitch. How livestream ads are priced in the Nordics, five cost drivers and how to get a quote.",
    locale: "en",
    alternates: [
      { hreflang: "en", href: "/twitch-advertising-cost" },
      { hreflang: "no", href: "/twitch-annonsering-pris" },
      { hreflang: "x-default", href: "/twitch-advertising-cost" },
    ],
  },
  {
    route: "/twitch-annonsering-pris",
    title: "Hva koster Twitch-annonsering i Norge? | Beta Ads",
    description:
      "Ingen plattform har en prisliste for Twitch-annonsering, ikke engang Twitch. Slik prises livestream-annonsering i Norge og slik får du et reelt tilbud.",
    locale: "no",
    alternates: [
      { hreflang: "no", href: "/twitch-annonsering-pris" },
      { hreflang: "en", href: "/twitch-advertising-cost" },
      { hreflang: "x-default", href: "/twitch-advertising-cost" },
    ],
  },
  {
    route: "/kick-advertising-cost",
    title: "What Does Kick Advertising Cost? | Beta Ads",
    description:
      "Kick has no public rate card. Its 2026 Ads Beta sells direct, programmatic and open-exchange inventory in USD CPM. How Kick ads are priced in the Nordics.",
    locale: "en",
  },
  {
      route: "/twitch-agency-norway",
      title: "Twitch Agency in Norway | Beta Ads",
      description:
        "Beta Ads is a Norwegian Twitch agency running native ads in the broadcast. How to choose a Twitch agency in Norway, what it costs and the alternatives.",
      locale: "en",
    },
  {
      route: "/twitch-byra-norge",
      title: "Twitch-byrå i Norge | Beta Ads",
      description:
        "Beta Ads er et norsk Twitch-byrå med native annonsering i sendingen. Slik velger du Twitch-byrå i Norge, hva det koster og hvilke alternativer du har.",
      locale: "no",
    },
  {
    route: "/gaming-influencer-byra-norge",
    title: "Gaming influencer-byrå i Norge | Beta Ads",
    description:
      "Slik når du gamere i Norge: influencer-avtale med én streamer, annonse inne i sendingen hos mange, eller Twitch-annonse. Se forskjellen på en ekte sending.",
    locale: "no",
    image: "/lovable-uploads/og/gaming-influencer-byra-norge.jpg",
    ogImageWidth: 1200,
    ogImageHeight: 630,
  },
  {
    route: "/sponse-streamer-pris",
    title: "Hva koster det å sponse en streamer i Norge? | Beta Ads",
    description:
      "Regn om et sponsortilbud til pris per 1 000 seere med ekte Twitch-seertall. Hva honoraret bygger på, og hva du bør avtale før du signerer.",
    locale: "no",
    image: "/lovable-uploads/og/sponse-streamer-pris.jpg",
    ogImageWidth: 1200,
    ogImageHeight: 630,
  },
  {
    route: "/twitch-advertising-companies-nordics",
    title: "Twitch Advertising Companies in the Nordics 2026 | Beta Ads",
    description:
      "Which companies can run Twitch advertising in Norway, Sweden, Denmark and Finland, grouped by what you need to buy. Every fact is sourced.",
  },
  {
    route: "/glossary",
    title: "Livestream Advertising Glossary: Twitch and Kick Terms",
    description:
      "The terms you meet when you buy ads on Twitch, YouTube, Kick and TikTok LIVE: CPM, completed view, overlay, concurrent viewers and VOD, in one line each.",
    locale: "en",
    alternates: [
      { hreflang: "no", href: "/ordbok" },
      { hreflang: "en", href: "/glossary" },
      { hreflang: "x-default", href: "/glossary" },
    ],
  },
  {
    route: "/ordbok",
    title: "Ordbok: livestream-annonsering, Twitch og streamere | Beta Ads",
    description:
      "Ordene du møter når du kjøper reklame på Twitch, YouTube, Kick og TikTok LIVE: CPM, fullført visning, overlay, samtidige seere og VOD, forklart på norsk.",
    locale: "no",
    alternates: [
      { hreflang: "no", href: "/ordbok" },
      { hreflang: "en", href: "/glossary" },
      { hreflang: "x-default", href: "/glossary" },
    ],
  },
  {
    route: "/beste-twitch-byra-norge",
    title: "Twitch-byråer i Norge 2026: oversikt med kilder | Beta Ads",
    description:
      "Kart over byråene som jobber med Twitch og gaming-streamere i Norge: hva de gjør, hvordan de tar betalt og hvem de passer for. Alle fakta med kilde.",
    locale: "no",
    image: "/lovable-uploads/og/beste-twitch-byra-norge.jpg",
    ogImageWidth: 1200,
    ogImageHeight: 630,
  },
  {
    route: "/nordic-livestream-advertising",
    title: "Nordic Livestream Advertising: Brand Field Guide | Beta Ads",
    description:
      "Who is watching, which platforms matter, what Nordic inventory exists and what native overlay campaigns deliver. A field guide with real campaign results.",
    locale: "en",
  },
  {
    route: "/campaign-compliance",
    title: "Campaign Setup Verification | Beta Ads",
    description:
      "Check that every creator on a livestream campaign put the banner up, added the command to the title, went live and used a tracked link, on every channel.",
    locale: "en",
  },
  {
    route: "/tiktok-live-advertising",
    title: "TikTok LIVE Advertising: Ads in Creator Streams | Beta Ads",
    description:
      "New on Beta Ads: animated brand overlays inside TikTok LIVE streams, next to Twitch, YouTube and Kick. Talk to us about a first TikTok LIVE campaign.",
    locale: "en",
  },
  {
    route: "/for-marketing-executives",
    title: "Livestream Advertising for Marketing Executives | Beta Ads",
    description:
      "Livestream ads on Twitch, YouTube and Kick, reported like the rest of your media: what you bought, what was delivered, where it ran and if it was safe.",
    locale: "en",
  },
  {
    route: "/campaign-builder",
    title: "Campaign Builder: Livestream Ads in Five Steps | Beta Ads",
    description:
      "Build a livestream ad campaign in one flow: objective, audience, format, asset and review. Your creative becomes an animated overlay with a chat command.",
    locale: "en",
  },
  {
    route: "/virtual-product-placement",
    title: "Virtual Product Placement in Live Streams and Clips | Beta Ads",
    description:
      "Put your product inside the game scene on Twitch, Kick and YouTube. One product photo becomes a 3D model, placed live and in clips. Now in the Nordics.",
    locale: "en",
  },
  {
    route: "/streamer-explorer",
    title: "Streamer Explorer: Search 39,000+ Streamers | Beta Ads",
    description:
      "Search and filter 39,000+ streamers on Twitch, YouTube and Kick by platform, country, language and category, and build the streamer list for your campaign.",
    locale: "en",
  },
  {
    route: "/twitch-sponsorship-checker",
    title: "Twitch Streamer Sponsorships: Who Sponsors Whom | Beta Ads",
    description:
      "See the sponsorships of any Twitch streamer: every brand deal, dated, with the stream titles that prove it. Plus how streamer sponsorships work and cost.",
    locale: "en",
  },
  {
    route: "/reporting",
    title: "Livestream Ad Reporting: Live Dashboard and PDF | Beta Ads",
    description:
      "Follow every livestream campaign live: delivery per streamer and stream, verification clips, clicks, chat and polls. Then send one PDF report.",
    locale: "en",
  },
  {
    route: "/programmatic",
    title: "Programmatic Livestream Ads on Adform and Magnite | Beta Ads",
    description:
      "Buy livestream ads on Twitch, YouTube and Kick programmatically: we set up a private deal on Adform or Magnite, share the deal ID, you target it in a DSP.",
    locale: "en",
  },
  {
    route: "/creative-library",
    title: "Creative Library: Livestream Overlay Ideas | Beta Ads",
    description:
      "Animated overlays for brands on Twitch, YouTube and Kick, sorted by industry: campaigns we ran, concepts made for pitches and partner-network examples.",
    locale: "en",
  },
  {
    route: "/livestream-clipping",
    title: "Livestream + clipping campaigns | Beta Ads",
    description:
      "Add clipping to your livestream campaign: 20+ streamers test your product live, and the best moments become thousands of clips on TikTok, Reels and Shorts.",
    locale: "en",
  },
  {
    route: "/pricing",
    title: "Pricing: Pay Per View That Played | Beta Ads",
    description:
      "Livestream ads on Twitch, YouTube, Kick and TikTok LIVE, priced per 1,000 views that fully played. From 100,000 NOK. Undelivered views refunded.",
    locale: "en",
  },
  {
    route: "/brand-safety",
    title: "Brand Safety for Livestream Ads: Swearing Check | Beta Ads",
    description:
      "Each ad play on Twitch, YouTube and Kick is recorded, transcribed, translated to English and checked for swearing, then rated no, low, medium or high risk.",
    locale: "en",
  },
  {
    route: "/livestream-chat-engagement",
    title: "Chat Tracking for Livestream Campaigns | Beta Ads",
    description:
      "See what live chat says about your brand during the campaign: keyword tracking on every channel, deduplicated counts, translation and tone scoring.",
    locale: "en",
  },
  {
    route: "/working-with-us",
    title: "Working with us: managed campaigns or self-serve | Beta Ads",
    description:
      "Two ways to run livestream ads: we run campaigns from brief to report, or agencies launch and resell them in self-serve, or buy a private deal in a DSP.",
    locale: "en",
  },
  {
    route: "/managed-campaigns",
    title: "Managed livestream campaigns: we run it A to Z | Beta Ads",
    description:
      "Managed Twitch, YouTube and Kick campaigns for brands and first tests. We pick streamers, design the overlay, launch, verify and report. From 100,000 NOK.",
    locale: "en",
  },
  {
    route: "/self-serve",
    title: "Self-serve livestream ads for media agencies | Beta Ads",
    description:
      "Your own Beta Ads login to find streamers and launch livestream campaigns for clients on your terms. Or buy a private deal on Adform or Magnite in a DSP.",
    locale: "en",
  },
  {
    route: "/report/sample",
    title: "Sample campaign report | Beta Ads",
    description:
      "What a Beta Ads campaign report contains: completed views, verified clicks, delivery per streamer, audience and chat tracking. Fictional brand and numbers.",
    locale: "en",
  },
  {
    route: "/login",
    title: "Request access | Beta Ads platform login",
    description: "Agencies and brands get their own Beta Ads login on request. Tell us who you are and how you buy, and we set up your access.",
    locale: "en",
  },
  {
    route: "/terms",
    title: "Terms of Service | Beta Ads",
    description: "Terms of Service for Beta Ads by Beta Agency AS. Read our terms covering service usage, intellectual property, and liability.",
    locale: "en",
  },
  {
    route: "/privacy",
    title: "Privacy Policy | Beta Ads",
    description: "Privacy Policy for Beta Ads by Beta Agency AS. How we collect, use, and protect your data in compliance with GDPR and Norwegian data protection law.",
    locale: "en",
  },
];

// ---------------------------------------------------------------------------
// CASE STUDIES — mirror of src/pages/CaseStudy*.tsx <SEO> calls.
// datePublished mirrors datePublished in each page's Article JSON-LD.
// image is the og:image set on the <SEO> component (null if none).
// ---------------------------------------------------------------------------
const CASE_STUDIES = [
  {
    route: "/case-study/samsung",
    title: "Samsung Twitch Case Study: 800,185 Completed Views | Beta Ads",
    description:
      "Samsung Galaxy S25 Ultra and Z Fold7 on Norwegian Twitch: 800,185 completed views, 71 streamer slots, zero adblock impact.",
    locale: "en",
    datePublished: "2025-12-01",
    image: "/lovable-uploads/samsung-fold7-banner.jpg",
    ogImageWidth: 850,
    ogImageHeight: 500,
  },
  {
    route: "/case-study/samsung-fold7",
    title: "Samsung Z Fold7 Twitch Case Study: 300,054 Completed Views | Beta Ads",
    description:
      "Samsung Galaxy Z Fold7 on Norwegian Twitch: 300,054 completed views across 28 Norwegian streamers. Zero adblock impact.",
    locale: "en",
    datePublished: "2026-01-01",
    image: "/lovable-uploads/samsung-zfold7-banner.png",
    ogImageWidth: 1000,
    ogImageHeight: 1000,
  },
  {
    route: "/case-study/surfshark-finland",
    title: "Surfshark Finland Twitch Case Study: 119,041 Completed Views | Beta Ads",
    description:
      "Surfshark VPN on Finnish Twitch: 100,000 views bought and 119,041 completed views delivered across 14 creators. 1,281 clicks and 2,833 poll votes.",
    locale: "en",
    datePublished: "2026-10-07",
    image: "/lovable-uploads/case-surfshark-finland/poll-driving.webp",
    ogImageWidth: 1280,
    ogImageHeight: 720,
  },
  {
    route: "/case-study/saily",
    title: "Saily eSIM Twitch Case Study: 102,794 Completed Views | Beta Ads",
    description:
      "Saily on Norwegian Twitch: 102,794 completed views, 518 verified clicks, 0.50% CTR across 22 streamers. 53,229 unique viewers in peak travel season.",
    locale: "en",
    datePublished: "2025-11-01",
    image: "/og/og-home.jpg",
  },
  {
    route: "/case-study/shure",
    title: "Shure MV6 Twitch Case Study: 182,554 Completed Views | Beta Ads",
    description:
      "Shure MV6 on Norwegian Twitch with one creator, detoo: 182,554 completed views, 2,378 verified clicks and a 9.12% peak-day CTR. 48,617 unique viewers.",
    locale: "en",
    datePublished: "2025-08-12",
    image: "/lovable-uploads/shure-mv6-banner.jpg",
    ogImageWidth: 1200,
    ogImageHeight: 600,
  },
  {
    route: "/case-study/glorious",
    title: "Glorious Gaming Twitch Case Study: 137K+ Total Views | Beta Ads",
    description:
      "How Glorious used rich media overlays to promote the Model O3 mouse across 25 Nordic Twitch streamers, reaching 137K+ views in Finland, Norway, and Sweden.",
    locale: "en",
    datePublished: "2025-04-01",
    image: "/og/og-home.jpg",
  },
  {
    route: "/case-study/gokstad",
    title: "Gokstad Akademiet Twitch Case Study: 100K+ Completed Views | Beta Ads",
    description:
      "How Gokstad Akademiet recruited IT students through native Twitch overlays with 22 creators, 100K+ views, and 1.22% CTR across 49 categories.",
    locale: "en",
    datePublished: "2026-02-26",
    image: "/og/og-home.jpg",
  },
  {
    route: "/case-study/komplett",
    title: "Komplett Twitch Case Study: 151,278 Display Views | Beta Ads",
    description:
      "Komplett's tactical retail campaign hit a 4.48% peak-day CTR across 34 Norwegian gaming streamers. 151,278 display views, 1,768 verified clicks in 17 days.",
    locale: "en",
    datePublished: "2025-08-01",
    image: "/lovable-uploads/case-studies/komplett-preview.jpg",
    ogImageWidth: 1527,
    ogImageHeight: 1391,
  },
  {
    route: "/case-study/kristiania",
    title: "Høyskolen Kristiania Twitch Case Study: ~600K Display Views | Beta Ads",
    description:
      "Høyskolen Kristiania on Twitch: two parallel campaigns, ~600K display views, ~6,000 verified clicks across 31 Norwegian streamers over 5 weeks.",
    locale: "en",
    datePublished: "2025-09-01",
    image: "/og/og-home.jpg",
  },
  {
    route: "/case-study/nki",
    title: "NKI Twitch Case Study: 220,003 Completed Views | Beta Ads",
    description:
      "NKI quiz campaign on Norwegian Twitch: 220,003 completed views, 1,595 verified clicks, 90,356 unique viewers across 19 streamers in Oct-Nov 2025.",
    locale: "en",
    datePublished: "2025-11-28",
    image: "/lovable-uploads/case-studies/nki-detoo.png",
    ogImageWidth: 1065,
    ogImageHeight: 583,
  },
  {
    route: "/case-study/norstat",
    title: "Norstat Twitch Case Study: 70,083 Completed Views | Beta Ads",
    description:
      "How Norstat put its survey panel in front of young Norwegian men on Twitch: 20 streamers, 70,083 completed views and a 100% male audience, 76% aged 18 to 24.",
    locale: "en",
    datePublished: "2026-11-02",
    image: "/videos/norstat-recap-poster.webp",
    ogImageWidth: 1600,
    ogImageHeight: 900,
  },
];

// ---------------------------------------------------------------------------
// Blog post locale inference — mirrors src/pages/BlogPost.tsx detection.
// ---------------------------------------------------------------------------
const NORWEGIAN_CATEGORIES = new Set(["Guider", "Innsikt", "Strategi"]);
const FINNISH_CATEGORIES = new Set(["Oppaat"]);

function detectBlogLocale({ category, slug, title, excerpt }) {
  if (FINNISH_CATEGORIES.has(category) || /\b(suomi|mainonta-suomi|opas)\b/i.test(slug)) return "fi";
  if (/\b(sverige|reklam-sverige|svensk)\b/i.test(slug)) return "sv";
  if (NORWEGIAN_CATEGORIES.has(category)) return "no";
  if (category === "Streamer Guide" && /[æøå]/i.test(title || "")) return "no";
  if (/[æøå]/i.test(title || "") && /\b(hvordan|slik|norge|norsk|annonser|markedsf)\b/i.test((title + " " + (excerpt || "")).toLowerCase())) return "no";
  return "en";
}

// ---------------------------------------------------------------------------
// Parse blog posts from TypeScript source using regex.
// Returns [{ slug, title, description, locale, category }]
// ---------------------------------------------------------------------------
// Load a TypeScript data module by bundling it with esbuild and require()ing
// the result. Regex-parsing the source was tried first and silently broke: when
// blogPosts.ts was refactored to `[...posts_no, ...posts_sv, ...].filter(...)`
// the literal-array regex stopped matching, this returned [], and every blog
// post shipped with the fallback shell's homepage title and canonical. Evaluate
// the module instead so any future refactor of the data layer cannot desync it.
function loadTsModule(relPath, cacheKey) {
  const outfile = path.join(ROOT, "node_modules", ".cache", `seo-pages-${cacheKey}.cjs`);
  fs.mkdirSync(path.dirname(outfile), { recursive: true });
  buildSync({
    entryPoints: [path.join(ROOT, relPath)],
    bundle: true,
    format: "cjs",
    outfile,
    platform: "node",
    tsconfig: path.join(ROOT, "tsconfig.json"),
    logLevel: "silent",
  });
  const require = createRequire(import.meta.url);
  delete require.cache[require.resolve(outfile)];
  return require(outfile);
}

const { formatSeoTitle } = loadTsModule("src/lib/seoTitle.ts", "seo-title");

// Per-country blog hubs. Mirrors HUB_COPY in src/pages/BlogLocaleHub.tsx.
const BLOG_HUBS = [
  {
    locale: "no",
    hubSlug: "norge",
    h1: "Twitch-annonsering i Norge",
    intro:
      "Data og guider om Twitch, native overlay-annonsering og hvordan norske merkevarer når Gen Z der de faktisk er.",
  },
  {
    locale: "sv",
    hubSlug: "sverige",
    h1: "Twitch-annonsering i Sverige",
    intro:
      "Data och guider om Twitch, native overlay-annonsering och hur svenska varumärken når Gen Z där de faktiskt är.",
  },
  {
    locale: "fi",
    hubSlug: "suomi",
    h1: "Twitch-mainonta Suomessa",
    intro:
      "Dataa ja oppaita Twitchistä, natiiveista overlay-mainoksista ja siitä, miten suomalaiset brändit tavoittavat Z-sukupolven siellä missä se oikeasti on.",
  },
  {
    locale: "da",
    hubSlug: "danmark",
    h1: "Twitch-annoncering i Danmark",
    intro:
      "Data og guides om Twitch, native overlay-annoncering og hvordan danske brands når Gen Z, der hvor de faktisk er.",
  },
];

// Streamer profile shells, derived from the same data module StreamerProfile.tsx
// reads, so the title format here cannot drift from the rendered page.
function loadStreamerProfiles() {
  const { MARKET_CREATORS, MARKET_ROUNDUP, creatorSeoTitle, creatorSeoDescription } = loadTsModule("src/data/streamers.ts", "streamers");
  const out = [];
  for (const [market, creators] of Object.entries(MARKET_CREATORS || {})) {
    const roundup = MARKET_ROUNDUP?.[market];
    if (!roundup || !Array.isArray(creators)) continue;
    for (const c of creators) {
      out.push({
        handle: c.handle,
        locale: roundup.seoLocale,
        image: c.image || null,
        title: creatorSeoTitle(c, roundup.seoLocale),
        description: creatorSeoDescription(c),
      });
    }
  }
  return out;
}

function parseBlogPosts() {
  const { blogPostsAll: blogPosts } = loadTsModule("src/data/blogPostsAll.ts", "blog");
  if (!Array.isArray(blogPosts)) {
    throw new Error("blogPosts.ts did not export a blogPosts array");
  }

  return blogPosts.map((p) => {
    // An explicit locale on the post wins; detectBlogLocale is the legacy
    // heuristic for older posts that predate the field.
    const locale =
      p.locale ||
      detectBlogLocale({
        category: p.category,
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
      });

    const pick = (obj, fallback) =>
      (obj && (obj[locale] || obj.en)) || fallback;

    // seoKeywords is either a bare array or a per-locale record of arrays or
    // comma-joined strings, depending on when the post was written.
    const rawKeywords = Array.isArray(p.seoKeywords) ? p.seoKeywords : pick(p.seoKeywords, "");
    const keywords = (Array.isArray(rawKeywords) ? rawKeywords : String(rawKeywords).split(","))
      .map((k) => String(k).trim())
      .filter(Boolean)
      .slice(0, 8)
      .join(", ");

    return {
      slug: p.slug,
      title: pick(p.seoTitle, `${p.title} | Beta Ads`),
      rawTitle: p.title,
      description: pick(p.seoDescription, p.excerpt),
      locale,
      category: p.category,
      image: p.image || null,
      dateISO: p.dateISO || null,
      keywords,
      translationGroup: p.translationGroup || null,
    };
  });
}

// ---------------------------------------------------------------------------
// JSON-LD builder for blog posts
// Injected into static shells so Googlebot sees it on first-pass crawl
// without needing to execute React's useEffect-driven react-helmet-async.
// ---------------------------------------------------------------------------
function buildBlogPostingJsonLd({ slug, rawTitle, description, image, dateISO, keywords, locale }) {
  const pageUrl = `${BASE_URL}/blog/${slug}`;
  const imageUrl = image ? (image.startsWith("http") ? image : `${BASE_URL}${image}`) : null;

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${pageUrl}#article`,
      "headline": rawTitle,
      "description": description,
      "url": pageUrl,
      ...(imageUrl ? { "image": imageUrl } : {}),
      ...(dateISO ? { "datePublished": dateISO, "dateModified": BUILD_DATE } : {}),
      "author": {
        "@type": "Organization",
        "name": "Beta Ads",
        "url": BASE_URL,
        "sameAs": ["https://www.linkedin.com/company/beta-ads-nordics/", "https://discord.gg/tSmM6XMEkn"]
      },
      "publisher": {
        "@type": "Organization",
        "name": "Beta Ads",
        "logo": {
          "@type": "ImageObject",
          "url": `${BASE_URL}/lovable-uploads/logo-color.png`,
          "width": 200,
          "height": 50
        }
      },
      "mainEntityOfPage": { "@type": "WebPage", "@id": pageUrl },
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "inLanguage": locale,
      ...(keywords ? { "keywords": keywords } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
        { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${BASE_URL}/blog` },
        { "@type": "ListItem", "position": 3, "name": rawTitle, "item": pageUrl }
      ]
    }
  ];

  return schema.map(s =>
    `  <script type="application/ld+json">\n  ${JSON.stringify(s, null, 2).replace(/\n/g, "\n  ")}\n  </script>`
  ).join("\n");
}

// ---------------------------------------------------------------------------
// JSON-LD builder for case study pages
// Injects Article + BreadcrumbList so Googlebot sees structured data on
// first-pass crawl without needing React/JS hydration.
// ---------------------------------------------------------------------------
function buildCaseStudyJsonLd({ route, title, description, image, datePublished }) {
  const pageUrl = `${BASE_URL}${route}`;
  const imageUrl = image ? (image.startsWith("http") ? image : `${BASE_URL}${image}`) : null;
  // Strip " | Beta Ads" suffix for the Article headline
  const headline = title.replace(/\s*\|\s*Beta Ads\s*$/, "");

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${pageUrl}#article`,
      "headline": headline,
      "description": description,
      "url": pageUrl,
      ...(imageUrl ? { "image": imageUrl } : {}),
      ...(datePublished ? { "datePublished": datePublished, "dateModified": BUILD_DATE } : {}),
      "author": {
        "@type": "Organization",
        "name": "Beta Ads",
        "url": BASE_URL,
        "sameAs": ["https://www.linkedin.com/company/beta-ads-nordics/", "https://discord.gg/tSmM6XMEkn"]
      },
      "publisher": {
        "@type": "Organization",
        "name": "Beta Ads",
        "logo": {
          "@type": "ImageObject",
          "url": `${BASE_URL}/lovable-uploads/logo-color.png`,
          "width": 200,
          "height": 50
        },
      },
      "mainEntityOfPage": { "@type": "WebPage", "@id": pageUrl },
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "inLanguage": "en",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
        { "@type": "ListItem", "position": 2, "name": "Case Studies", "item": `${BASE_URL}/case-studies` },
        { "@type": "ListItem", "position": 3, "name": headline, "item": pageUrl },
      ],
    },
  ];

  return schema.map(s =>
    `  <script type="application/ld+json">\n  ${JSON.stringify(s, null, 2).replace(/\n/g, "\n  ")}\n  </script>`
  ).join("\n");
}

// ---------------------------------------------------------------------------
// HTML injection helpers
// ---------------------------------------------------------------------------
function toAbsolute(href) {
  return href.startsWith("http") ? href : `${BASE_URL}${href}`;
}

function escapeHtmlAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function buildHreflangBlock(alternates) {
  if (!alternates || alternates.length === 0) return "";
  const MARKER_START = "<!-- beta-ads:hreflang-start -->";
  const MARKER_END = "<!-- beta-ads:hreflang-end -->";
  const tags = alternates
    .map(
      ({ hreflang, href }) =>
        `    <link rel="alternate" hreflang="${hreflang}" href="${toAbsolute(href)}" />`,
    )
    .join("\n");
  return `${MARKER_START}\n${tags}\n    ${MARKER_END}`;
}

// Crawlable homepage content, injected into #root of the homepage shell only.
// The homepage is too heavy for @sparticuz to prerender at build time (all 157
// other routes prerender fine), so it keeps the SEO shell — and a shell with an
// empty <div id="root"> gives AI crawlers ~230 chars to read. This block fixes
// that. The client uses createRoot(), which REPLACES #root on mount, so real
// visitors never see this markup; it is a no-JS fallback that mirrors the live
// homepage (not cloaking). Kept entity-dense for GEO: the legal-name binding
// sentence, the positioning line, services, real clients, markets, org number.
const HOME_CONTENT = `
      <main style="margin:0;min-height:100vh;background:#0b0b0e;color:#f2f4f8;font-family:Inter,system-ui,-apple-system,sans-serif;line-height:1.6">
        <div style="max-width:820px;margin:0 auto;padding:4rem 1.5rem">
          <div style="display:flex;align-items:center;gap:.6rem;margin-bottom:3rem">
            <span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#e94f37"></span>
            <span style="font-weight:700;letter-spacing:-.01em">Beta Ads</span>
          </div>
          <h1 style="font-size:2.25rem;line-height:1.15;font-weight:700;letter-spacing:-.02em;margin:0 0 1.25rem">Native Twitch and livestream advertising for Nordic brands</h1>
          <p style="color:#a8adb8;margin:0 0 1rem">Beta Ads is the trading name of Beta Agency AS (org. 933&nbsp;303&nbsp;136), a Norwegian livestream advertising agency based in Oslo with its registered office in Frosta, selling across Norway, Sweden, Denmark and Finland.</p>
          <p style="color:#a8adb8;margin:0 0 2.5rem">We place native overlay ads inside live streams on Twitch, YouTube and Kick. Because the ad renders inside the broadcast feed, an ad blocker has nothing to remove. Campaigns run across more than 39,000 streamers in our Streamer Explorer database in Norway, Sweden, Denmark and Finland with verified per-impression reporting.</p>
          <h2 style="font-size:.75rem;text-transform:uppercase;letter-spacing:.12em;color:#e94f37;margin:0 0 .75rem">What Beta Ads does</h2>
          <ul style="margin:0 0 2.5rem;padding-left:1.1rem;color:#a8adb8">
            <li>Native overlay advertising on Twitch, YouTube Live and Kick</li>
            <li>Nordic creator campaigns across Norway, Sweden, Denmark and Finland</li>
            <li>Verified ad-delivery and brand-safety reporting</li>
            <li>Both managed and self-serve livestream ad campaigns</li>
          </ul>
          <h2 style="font-size:.75rem;text-transform:uppercase;letter-spacing:.12em;color:#e94f37;margin:0 0 .75rem">Selected clients</h2>
          <p style="color:#a8adb8;margin:0 0 2.5rem">Samsung, Surfshark, Saily, Shure, Komplett, Glorious, NKI and H\u00f8yskolen Kristiania.</p>
          <h2 style="font-size:.75rem;text-transform:uppercase;letter-spacing:.12em;color:#e94f37;margin:0 0 .75rem">Why native livestream advertising</h2>
          <p style="color:#a8adb8;margin:0 0 2.5rem">Streaming's young, engaged audience blocks display and pre-roll ads at the highest rate of any group. A native overlay is rendered inside the stream, so it reaches that audience where interruptive formats cannot.</p>
          <h2 style="font-size:.75rem;text-transform:uppercase;letter-spacing:.12em;color:#e94f37;margin:0 0 .75rem">Contact</h2>
          <p style="color:#a8adb8;margin:0"><a href="mailto:sales@beta-ads.no" style="color:#f2f4f8">sales@beta-ads.no</a> &middot; Beta Agency AS, org. 933&nbsp;303&nbsp;136</p>
        </div>
      </main>`;

function injectMeta(shellHtml, { title: rawPageTitle, description, canonical, locale, alternates, image, ogType = "website", articlePublishedTime = null, ogImageWidth = 1200, ogImageHeight = 630, robots = null }) {
  let html = shellHtml;
  // <meta name="robots">: the shell's default is "index, follow, ..."; a page
  // kept out of the index (e.g. a noindexed blog translation) overrides it.
  if (robots) {
    const robotsTag = `<meta name="robots" content="${robots}" />`;
    if (/<meta\s+name="robots"/.test(html)) {
      html = html.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/, robotsTag);
    } else {
      html = html.replace("</head>", `    ${robotsTag}\n  </head>`);
    }
  }
  // Same rule as <SEO>: " | Beta Ads" only when the whole title fits in 60.
  const title = formatSeoTitle(rawPageTitle);
  const canonicalUrl = toAbsolute(canonical);
  const ogLocale = OG_LOCALES[locale] || "en_US";
  const ogImage = image ? toAbsolute(image) : null;

  const escapedTitle = escapeHtmlAttr(title);
  const escapedDesc = escapeHtmlAttr(description);

  // <html lang>
  // Tolerate extra attributes on <html> (class, dir, data-*) - an exact-shape
  // regex here silently no-ops and ships every locale as lang="en".
  html = html.replace(/<html\b[^>]*\blang="[^"]*"/, (tag) => tag.replace(/lang="[^"]*"/, `lang="${locale}"`));

  // <title>
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);

  // <meta name="description">
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapedDesc}">`,
  );

  // <link rel="canonical">
  const canonicalTag = `<link rel="canonical" href="${canonicalUrl}" />`;
  if (/<link\s+rel="canonical"/.test(html)) {
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, canonicalTag);
  } else {
    html = html.replace("</head>", `    ${canonicalTag}\n  </head>`);
  }

  // og:title
  if (/<meta\s+property="og:title"/.test(html)) {
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${escapedTitle}" />`,
    );
  } else {
    html = html.replace("</head>", `    <meta property="og:title" content="${escapedTitle}" />\n  </head>`);
  }

  // og:description
  if (/<meta\s+property="og:description"/.test(html)) {
    html = html.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${escapedDesc}" />`,
    );
  } else {
    html = html.replace("</head>", `    <meta property="og:description" content="${escapedDesc}" />\n  </head>`);
  }

  // og:url
  const ogUrlTag = `<meta property="og:url" content="${canonicalUrl}" />`;
  if (/<meta\s+property="og:url"/.test(html)) {
    html = html.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, ogUrlTag);
  } else {
    html = html.replace("</head>", `    ${ogUrlTag}\n  </head>`);
  }

  // og:type
  const ogTypeTag = `<meta property="og:type" content="${ogType}" />`;
  if (/<meta\s+property="og:type"/.test(html)) {
    html = html.replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/, ogTypeTag);
  } else {
    html = html.replace("</head>", `    ${ogTypeTag}\n  </head>`);
  }

  // og:locale
  const ogLocaleTag = `<meta property="og:locale" content="${ogLocale}" />`;
  if (/<meta\s+property="og:locale"/.test(html)) {
    html = html.replace(/<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/, ogLocaleTag);
  } else {
    html = html.replace("</head>", `    ${ogLocaleTag}\n  </head>`);
  }

  // og:image + twitter:image — critical for social share cards. Inject the
  // per-page image so non-JS social crawlers (LinkedIn, some Slack/Teams
  // previewers) see the right image on first fetch instead of the default shell.
  if (ogImage) {
    const imageTags = [
      `<meta property="og:image" content="${ogImage}" />`,
      `<meta property="og:image:width" content="${ogImageWidth}" />`,
      `<meta property="og:image:height" content="${ogImageHeight}" />`,
      `<meta property="og:image:alt" content="${escapedTitle}" />`,
      `<meta name="twitter:image" content="${ogImage}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
    ];
    for (const tag of imageTags) {
      const [, propOrName, key] = tag.match(/<meta\s+(property|name)="([^"]+)"/) || [];
      if (!key) continue;
      const existingRe = new RegExp(
        `<meta\\s+${propOrName}="${key.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}"\\s+content="[^"]*"\\s*\\/?>`,
      );
      if (existingRe.test(html)) {
        html = html.replace(existingRe, tag);
      } else {
        html = html.replace("</head>", `    ${tag}\n  </head>`);
      }
    }
  }

  // hreflang alternates (in a stable marker-delimited block)
  const hreflangBlock = buildHreflangBlock(alternates);
  if (hreflangBlock) {
    const existingBlock = /<!-- beta-ads:hreflang-start -->[\s\S]*?<!-- beta-ads:hreflang-end -->/;
    if (existingBlock.test(html)) {
      html = html.replace(existingBlock, hreflangBlock);
    } else {
      html = html.replace("</head>", `    ${hreflangBlock}\n  </head>`);
    }
  }

  // article:published_time + article:author — improves LinkedIn/Facebook share cards
  if (ogType === "article" && articlePublishedTime) {
    const pubTag = `<meta property="article:published_time" content="${articlePublishedTime}" />`;
    const authorTag = `<meta property="article:author" content="https://www.linkedin.com/company/beta-ads-nordics/" />`;
    if (!html.includes('article:published_time')) {
      html = html.replace("</head>", `    ${pubTag}\n  </head>`);
    }
    if (!html.includes('article:author')) {
      html = html.replace("</head>", `    ${authorTag}\n  </head>`);
    }
  }

  // twitter:title / twitter:description (mirror og values)
  if (/<meta\s+name="twitter:title"/.test(html)) {
    html = html.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${escapedTitle}" />`,
    );
  }
  if (/<meta\s+name="twitter:description"/.test(html)) {
    html = html.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${escapedDesc}" />`,
    );
  }

  return html;
}

function writeShell(targetPath, html) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, html, "utf-8");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  const indexPath = path.join(DIST, "index.html");
  if (!fs.existsSync(indexPath)) {
    console.error("❌ dist/index.html not found — run `vite build` first.");
    process.exit(1);
  }

  const shell = fs.readFileSync(indexPath, "utf-8");
  let staticCount = 0;
  let caseStudyCount = 0;
  let blogCount = 0;

  // Static pages
  for (const page of STATIC_PAGES) {
    const { route, title, description, locale, alternates } = page;
    const html = injectMeta(shell, {
      title,
      description,
      canonical: route,
      locale,
      alternates,
    });
    if (route === "/") {
      // Inject the crawlable homepage content into #root (see HOME_CONTENT).
      // prerender.mjs runs after this; if the homepage prerender succeeds it
      // overwrites this with the full render, and if it fails (fail-open) this
      // richer shell survives instead of an empty one.
      const homeHtml = html.replace('<div id="root"></div>', `<div id="root">${HOME_CONTENT}</div>`);
      fs.writeFileSync(indexPath, homeHtml, "utf-8");
    } else {
      writeShell(path.join(DIST, route.replace(/^\//, ""), "index.html"), html);
    }
    staticCount++;
  }

  // Case studies
  for (const page of CASE_STUDIES) {
    const { route, title, description, locale, datePublished, image, ogImageWidth, ogImageHeight } = page;
    let html = injectMeta(shell, {
      title,
      description,
      canonical: route,
      locale,
      image,
      ogType: "article",
      articlePublishedTime: datePublished || null,
      ogImageWidth: ogImageWidth || 1200,
      ogImageHeight: ogImageHeight || 630,
    });
    // Inject Article + BreadcrumbList JSON-LD for first-pass Googlebot crawl.
    const jsonLdBlock = buildCaseStudyJsonLd({ route, title, description, image, datePublished });
    const MARKER = "<!-- beta-ads:case-study-jsonld -->";
    if (html.includes(MARKER)) {
      html = html.replace(
        new RegExp(`${MARKER}[\\s\\S]*?<!-- beta-ads:case-study-jsonld-end -->`),
        `${MARKER}\n${jsonLdBlock}\n  <!-- beta-ads:case-study-jsonld-end -->`
      );
    } else {
      html = html.replace("</head>", `    ${MARKER}\n${jsonLdBlock}\n  <!-- beta-ads:case-study-jsonld-end -->\n  </head>`);
    }
    writeShell(path.join(DIST, route.replace(/^\//, ""), "index.html"), html);
    caseStudyCount++;
  }

  // Recap films: index + one watch page per film in src/data/films.ts.
  // Copy mirrors the <SEO> calls in src/pages/Films.tsx and src/pages/FilmWatch.tsx.
  // No JSON-LD here: the prerender captures the page's own VideoObject, and a
  // second copy in the shell would duplicate it.
  const { FILMS } = loadTsModule("src/data/films.ts", "films");
  writeShell(path.join(DIST, "films", "index.html"), injectMeta(shell, {
    title: "Campaign recap films from Twitch",
    description: "Short recap films from Beta Ads campaigns on Twitch for Samsung, Surfshark, Glorious, NKI, Norstat and Gokstad Akademiet, with real clips from the streams.",
    canonical: "/films",
    locale: "en",
    image: "/videos/surfshark-finland-recap-poster.webp",
    ogImageWidth: 1600,
    ogImageHeight: 900,
  }));
  for (const f of FILMS) {
    writeShell(path.join(DIST, "films", f.slug, "index.html"), injectMeta(shell, {
      title: f.seoTitle,
      description: f.metaDescription,
      canonical: `/films/${f.slug}`,
      locale: "en",
      image: `/videos/${f.slug}-recap-poster.webp`,
      ogType: "video.other",
      ogImageWidth: 1600,
      ogImageHeight: 900,
    }));
  }

  // Comparison pages: hub + one shell per entry in src/data/competitors.ts.
  const { competitors, COMPARE_PUBLISHED } = loadTsModule("src/data/competitors.ts", "competitors");
  if (COMPARE_PUBLISHED) {
  writeShell(path.join(DIST, "compare", "index.html"), injectMeta(shell, {
    title: "Beta Ads alternatives and comparisons | Beta Ads",
    description: "How Beta Ads compares with Twitch Ads, StreamElements, inStreamly, Lurkit and influencer agencies for Nordic livestream ads. Sourced, dated and honest.",
    canonical: "/compare",
    locale: "en",
  }));
  for (const c of competitors) {
    const route = `/compare/${c.slug}`;
    writeShell(path.join(DIST, "compare", c.slug, "index.html"), injectMeta(shell, {
      title: c.title, description: c.description, canonical: route, locale: "en",
    }));
  }
  }

  // Per-country blog hubs (/blog/norge, /blog/sverige, /blog/suomi, /blog/danmark).
  // Copy mirrors HUB_COPY in src/pages/BlogLocaleHub.tsx.
  let hubCount = 0;
  const hubAlternates = [
    ...BLOG_HUBS.map((h) => ({ hreflang: h.locale, href: `/blog/${h.hubSlug}` })),
    { hreflang: "en", href: "/blog" },
    { hreflang: "x-default", href: "/blog" },
  ];
  for (const hub of BLOG_HUBS) {
    const route = `/blog/${hub.hubSlug}`;
    const html = injectMeta(shell, {
      title: `${hub.h1} | Beta Ads`,
      description: hub.intro,
      canonical: route,
      locale: hub.locale,
      alternates: hubAlternates,
    });
    writeShell(path.join(DIST, "blog", hub.hubSlug, "index.html"), html);
    hubCount++;
  }

  // Streamer profiles (/streamere/<handle>) — derived from the same data module
  // the page component uses, so adding a creator needs no change here.
  let streamerCount = 0;
  for (const s of loadStreamerProfiles()) {
    const route = `/streamere/${s.handle}`;
    const html = injectMeta(shell, {
      title: s.title,
      description: s.description,
      canonical: route,
      locale: s.locale,
      image: s.image,
    });
    writeShell(path.join(DIST, "streamere", s.handle, "index.html"), html);
    streamerCount++;
  }

  // Blog posts
  const posts = parseBlogPosts();
  if (posts.length === 0) {
    // Previously this only console.error'd and the build stayed green, which is
    // how ~130 URLs shipped with the homepage's title and canonical for weeks.
    console.error("❌ parseBlogPosts() returned 0 posts — refusing to ship shells without blog coverage.");
    process.exit(1);
  }
  // Slugs kept out of the index (src/data/blogIndexing.ts): robots noindex in
  // the shell, and never listed as anyone's hreflang alternate.
  const { NOINDEX_BLOG_SLUGS } = loadTsModule("src/data/blogIndexing.ts", "blog-indexing");
  // translationGroup -> the indexable versions it exists in, for hreflang clusters.
  const groupMembers = new Map();
  for (const p of posts) {
    if (!p.translationGroup || NOINDEX_BLOG_SLUGS.has(p.slug)) continue;
    if (!groupMembers.has(p.translationGroup)) groupMembers.set(p.translationGroup, []);
    groupMembers.get(p.translationGroup).push(p);
  }
  for (const post of posts) {
    const canonical = `/blog/${post.slug}`;
    // Posts sharing a translationGroup are each other's language alternates, so
    // Google serves the right language per country instead of picking one.
    const noindex = NOINDEX_BLOG_SLUGS.has(post.slug);
    const cluster = post.translationGroup && !noindex ? groupMembers.get(post.translationGroup) : null;
    let alternates;
    if (noindex) {
      alternates = undefined;
    } else if (cluster && cluster.length > 1) {
      alternates = cluster.map((m) => ({ hreflang: m.locale, href: `/blog/${m.slug}` }));
      // x-default must be the same URL on every page of the cluster, or the
      // set is not reciprocal: the English version, else the group's original
      // (first in blogPostsAll order, before the per-locale files).
      const xDefault = cluster.find((m) => m.locale === "en") || cluster[0];
      alternates.push({ hreflang: "x-default", href: `/blog/${xDefault.slug}` });
    } else if (post.locale !== "en") {
      alternates = [
        { hreflang: post.locale, href: canonical },
        { hreflang: "x-default", href: canonical },
      ];
    }
    let html = injectMeta(shell, {
      title: post.title,
      description: post.description,
      canonical,
      locale: post.locale,
      alternates,
      image: post.image,
      ogType: "article",
      articlePublishedTime: post.dateISO || null,
      robots: noindex ? "noindex, follow" : null,
    });
    // Inject BlogPosting + BreadcrumbList JSON-LD into the static shell so
    // Googlebot sees structured data on first-pass crawl (before JS hydration).
    const jsonLdBlock = buildBlogPostingJsonLd(post);
    // Insert before </head> using a marker to avoid duplicates on re-runs.
    const MARKER = "<!-- beta-ads:blog-jsonld -->";
    if (html.includes(MARKER)) {
      html = html.replace(new RegExp(`${MARKER}[\\s\\S]*?<!-- beta-ads:blog-jsonld-end -->`), `${MARKER}\n${jsonLdBlock}\n  <!-- beta-ads:blog-jsonld-end -->`);
    } else {
      html = html.replace("</head>", `    ${MARKER}\n${jsonLdBlock}\n  <!-- beta-ads:blog-jsonld-end -->\n  </head>`);
    }
    writeShell(path.join(DIST, "blog", post.slug, "index.html"), html);
    blogCount++;
  }

  const total = staticCount + caseStudyCount + hubCount + streamerCount + blogCount;
  console.log(
    `✅ static HTML shells — ${staticCount} pages + ${caseStudyCount} case studies + ${hubCount} country hubs + ${streamerCount} streamer profiles + ${blogCount} blog posts (${total} total)`,
  );
}

main();
