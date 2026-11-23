/**
 * Fler-marked streamer-indeks.
 *
 * Samler creator-datasettene fra alle nordiske markeder bak felles oppslag, så
 * profilsiden (/streamere/<handle>) og hub-sidene kan finne en streamer uansett
 * hvilket land hun tilhører. Twitch-handles er globalt unike, så ett flatt
 * oppslag holder.
 *
 * Markedene legges til etter hvert som datasettene bygges:
 *   no -> norskeStreamere.ts (ferdig)
 *   se -> svenskaStreamare.ts
 *   da -> danskeStreamere.ts
 *   fi -> suomalaisetStriimaajat.ts
 */
import { CREATORS as NO_CREATORS, type CreatorProfile } from "@/data/norskeStreamere";
import { CREATORS as SE_CREATORS } from "@/data/svenskaStreamare";
import { CREATORS as DA_CREATORS } from "@/data/danskeStreamere";
import { CREATORS as FI_CREATORS } from "@/data/suomalaisetStriimaajat";

export type { CreatorProfile };

export type MarketCode = "no" | "se" | "da" | "fi";

/** Creator-lister per marked. */
export const MARKET_CREATORS: Partial<Record<MarketCode, CreatorProfile[]>> = {
  no: NO_CREATORS,
  se: SE_CREATORS,
  da: DA_CREATORS,
  fi: FI_CREATORS,
};

/** Flat liste over alle creators på tvers av markeder. */
export const ALL_CREATORS: CreatorProfile[] = Object.values(MARKET_CREATORS).flat();

/** Slå opp en creator på Twitch-handle på tvers av alle markeder. */
export function getCreatorByHandle(handle: string): CreatorProfile | undefined {
  const h = handle.toLowerCase();
  return ALL_CREATORS.find((c) => c.handle.toLowerCase() === h);
}

/** Hvilket marked en handle tilhører (for breadcrumbs/lenker). */
export function getMarketOfHandle(handle: string): MarketCode | undefined {
  const h = handle.toLowerCase();
  for (const [market, list] of Object.entries(MARKET_CREATORS) as [MarketCode, CreatorProfile[]][]) {
    if (list.some((c) => c.handle.toLowerCase() === h)) return market;
  }
  return undefined;
}

type Lang = CreatorProfile["language"];

/** Lokaliserte språk-labels per marked, på markedets eget språk. */
const MARKET_LABELS: Record<MarketCode, { native: string; en: string; on: string }> = {
  no: { native: "Norsk", en: "Engelsk", on: "Streamer på" },
  se: { native: "Svenska", en: "Engelska", on: "Streamar på" },
  da: { native: "Dansk", en: "Engelsk", on: "Streamer på" },
  fi: { native: "Suomi", en: "Englanti", on: "Striimaa kielellä" },
};

/** Streamer på engelsk vs. lokalt språk - styrer farge på språk-taggen. */
export function isNativeLanguage(lang: Lang): boolean {
  return lang === "no" || lang === "sv" || lang === "da" || lang === "fi";
}

/** Kort tag-tekst lokalisert til markedet, f.eks. "Svenska", "Engelska", "Suomi / Englanti". */
export function languageLabel(lang: Lang, market: MarketCode = "no"): string {
  const L = MARKET_LABELS[market];
  if (lang === "en") return L.en;
  if (lang === "mixed") return `${L.native} / ${L.en}`;
  return L.native;
}

/** Lengre tooltip lokalisert til markedet. */
export function languageTooltip(lang: Lang, market: MarketCode = "no"): string {
  const L = MARKET_LABELS[market];
  return `${L.on} ${(lang === "en" ? L.en : lang === "mixed" ? `${L.native} / ${L.en}` : L.native).toLowerCase()}`;
}

/** "Streamer på" / "Streamar på" / "Striimaa kielellä" - til legend-prefiks. */
export function languageLegendPrefix(market: MarketCode = "no"): string {
  return `${MARKET_LABELS[market].on}:`;
}

/** Roundup-post + lokaliserte navigasjons-etiketter per marked. */
/** Lokaliserte UI-etiketter for profilsiden + medieseksjonen per marked. */
export interface ProfileLabels {
  eyebrow: string;
  follow: string;
  highlights: string;
  twitchStats: string;
  followers: string;
  statusLabel: string;
  partner: string;
  affiliate: string;
  since: string;
  category: string;
  statsNote: string;
  avgViewers: string;
  peakViewers: string;
  hoursStreamed: string;
  trackerNote: string;
  watchTime: string;
  airTime: string;
  audienceInterests: string;
  streamerInterests: string;
  betaNote: string;
  inPress: string;
  sources: string;
  sourcesNote: string;
  latestYouTube: string;
  seeAllYouTube: string;
  allClipsTwitch: string;
  seeAllTikTok: string;
  clipsTab: string;
  reachRanking: string;
  clipsChart: string;
  viewsUnit: string;
}

const PROFILE_LABELS: Record<MarketCode, ProfileLabels> = {
  no: {
    eyebrow: "Norsk streaming", follow: "Følg", highlights: "Høydepunkter",
    twitchStats: "Twitch-statistikk", followers: "følgere", statusLabel: "Twitch-status",
    partner: "Partner", affiliate: "Affiliate", since: "på Twitch siden", category: "siste kategori",
    statsNote: "Tall hentet fra Twitch. Følgertall er et øyeblikksbilde og endrer seg kontinuerlig.",
    avgViewers: "snitt-seere", peakViewers: "peak-seere", hoursStreamed: "timer streamet",
    trackerNote: "Snitt-seere, peak og timer fra TwitchTracker (siste 30 dager). Et øyeblikksbilde som endrer seg.",
    watchTime: "timer sett", airTime: "timer live", audienceInterests: "Hva publikummet bryr seg om",
    streamerInterests: "Streameren interesserer seg for", betaNote: "Tall fra Beta Ads Streamer Explorer.",
    inPress: "I pressen", sources: "Bakgrunn og kilder",
    sourcesNote: "Faktagrunnlag hentet fra sjekkbare offentlige kilder. Tall fra trackere (følgere, gjennomsnittsseere) er øyeblikksbilder og varierer over tid.",
    latestYouTube: "Siste videoer på YouTube", seeAllYouTube: "Se alle på YouTube",
    allClipsTwitch: "Alle klipp på Twitch", seeAllTikTok: "Se alle på TikTok", clipsTab: "Twitch-klipp",
    reachRanking: "Snitt-seere vs. andre streamere", clipsChart: "Mest sette klipp", viewsUnit: "visninger",
  },
  se: {
    eyebrow: "Svensk streaming", follow: "Följ", highlights: "Höjdpunkter",
    twitchStats: "Twitch-statistik", followers: "följare", statusLabel: "Twitch-status",
    partner: "Partner", affiliate: "Affiliate", since: "på Twitch sedan", category: "senaste kategori",
    statsNote: "Siffror hämtade från Twitch. Följarantal är en ögonblicksbild och ändras kontinuerligt.",
    avgViewers: "snittittare", peakViewers: "max tittare", hoursStreamed: "timmar streamat",
    trackerNote: "Snittittare, max och timmar från TwitchTracker (senaste 30 dagarna). En ögonblicksbild som ändras.",
    watchTime: "sedda timmar", airTime: "timmar live", audienceInterests: "Vad publiken bryr sig om",
    streamerInterests: "Streamern intresserar sig för", betaNote: "Siffror från Beta Ads Streamer Explorer.",
    inPress: "I pressen", sources: "Bakgrund och källor",
    sourcesNote: "Faktaunderlag från kontrollerbara offentliga källor. Siffror från trackers är ögonblicksbilder och varierar över tid.",
    latestYouTube: "Senaste videor på YouTube", seeAllYouTube: "Se alla på YouTube",
    allClipsTwitch: "Alla klipp på Twitch", seeAllTikTok: "Se alla på TikTok", clipsTab: "Twitch-klipp",
    reachRanking: "Snittittare vs. andra streamers", clipsChart: "Mest sedda klipp", viewsUnit: "visningar",
  },
  da: {
    eyebrow: "Dansk streaming", follow: "Følg", highlights: "Højdepunkter",
    twitchStats: "Twitch-statistik", followers: "følgere", statusLabel: "Twitch-status",
    partner: "Partner", affiliate: "Affiliate", since: "på Twitch siden", category: "seneste kategori",
    statsNote: "Tal hentet fra Twitch. Følgertal er et øjebliksbillede og ændrer sig løbende.",
    avgViewers: "gns. seere", peakViewers: "maks seere", hoursStreamed: "timer streamet",
    trackerNote: "Gns. seere, maks og timer fra TwitchTracker (seneste 30 dage). Et øjebliksbillede der ændrer sig.",
    watchTime: "sete timer", airTime: "timer live", audienceInterests: "Hvad publikummet går op i",
    streamerInterests: "Streameren interesserer sig for", betaNote: "Tal fra Beta Ads Streamer Explorer.",
    inPress: "I pressen", sources: "Baggrund og kilder",
    sourcesNote: "Faktagrundlag fra kontrollerbare offentlige kilder. Tal fra trackere er øjebliksbilleder og varierer over tid.",
    latestYouTube: "Seneste videoer på YouTube", seeAllYouTube: "Se alle på YouTube",
    allClipsTwitch: "Alle klip på Twitch", seeAllTikTok: "Se alle på TikTok", clipsTab: "Twitch-klip",
    reachRanking: "Gns. seere vs. andre streamere", clipsChart: "Mest sete klip", viewsUnit: "visninger",
  },
  fi: {
    eyebrow: "Suomalainen striimaus", follow: "Seuraa", highlights: "Kohokohdat",
    twitchStats: "Twitch-tilastot", followers: "seuraajaa", statusLabel: "Twitch-status",
    partner: "Partner", affiliate: "Affiliate", since: "Twitchissä vuodesta", category: "viimeisin kategoria",
    statsNote: "Luvut haettu Twitchistä. Seuraajamäärä on tilannekuva ja muuttuu jatkuvasti.",
    avgViewers: "keskim. katsojat", peakViewers: "huippukatsojat", hoursStreamed: "tuntia striimattu",
    trackerNote: "Keskikatsojat, huippu ja tunnit TwitchTrackerista (viimeiset 30 päivää). Tilannekuva joka muuttuu.",
    watchTime: "katsottua tuntia", airTime: "tuntia livenä", audienceInterests: "Mistä yleisö välittää",
    streamerInterests: "Striimaaja on kiinnostunut", betaNote: "Luvut Beta Ads Streamer Explorerista.",
    inPress: "Mediassa", sources: "Taustat ja lähteet",
    sourcesNote: "Faktapohja tarkistettavista julkisista lähteistä. Trackereiden luvut ovat tilannekuvia ja vaihtelevat ajan myötä.",
    latestYouTube: "Uusimmat videot YouTubessa", seeAllYouTube: "Katso kaikki YouTubessa",
    allClipsTwitch: "Kaikki klipit Twitchissä", seeAllTikTok: "Katso kaikki TikTokissa", clipsTab: "Twitch-klipit",
  },
};

export function profileLabels(market: MarketCode = "no"): ProfileLabels {
  return PROFILE_LABELS[market];
}

export const MARKET_ROUNDUP: Record<
  MarketCode,
  { slug: string; back: string; all: string; noun: string; seoLocale: "no" | "sv" | "da" | "fi" }
> = {
  no: { slug: "norske-twitch-streamere-2026", back: "Tilbake til norske streamere", all: "Alle", noun: "Norske streamere", seoLocale: "no" },
  se: { slug: "svenska-twitch-streamare-2026", back: "Tillbaka till svenska streamers", all: "Alla", noun: "Svenska streamers", seoLocale: "sv" },
  da: { slug: "danske-twitch-streamere-2026", back: "Tilbage til danske streamere", all: "Alle", noun: "Danske streamere", seoLocale: "da" },
  fi: { slug: "suomalaiset-twitch-striimaajat-2026", back: "Takaisin suomalaisiin striimaajiin", all: "Kaikki", noun: "Suomalaiset striimaajat", seoLocale: "fi" },
};

// ---------------------------------------------------------------------------
// SEO copy for /streamere/<handle>. Shared by StreamerProfile.tsx and
// scripts/generate-seo-pages.mjs so the static shell and the rendered page
// always match. Title at most 60 chars (real name dropped if it does not fit),
// description at most 155 chars, cut at whole sentences of the blurb.
// ---------------------------------------------------------------------------
const SEO_TITLE_MAX = 60;
const SEO_DESC_MAX = 155;
const SEO_DESC_MIN = 120;

type SeoCreator = Pick<CreatorProfile, "name" | "realName" | "meta" | "blurb" | "seoDescription" | "twitchStats">;
type SeoLocale = (typeof MARKET_ROUNDUP)[MarketCode]["seoLocale"];

// Most search clicks land on full-name queries ("yacine laghmari"), so the
// title leads with the full name and gives a reason to click: who they are
// and the Twitch follower count shown on the page.
const SEO_WHO: Record<SeoLocale, { kind: string; followers: string }> = {
  no: { kind: "norsk streamer", followers: "følgere" },
  sv: { kind: "svensk streamer", followers: "följare" },
  da: { kind: "dansk streamer", followers: "følgere" },
  fi: { kind: "suomalainen striimaaja", followers: "seuraajaa" },
};

/** Rounded down so the title never claims more than the page shows: 2,8M · 188k · 7 800. */
function compactFollowers(n: number): string {
  if (n >= 1_000_000) return `${(Math.floor(n / 100_000) / 10).toString().replace(".", ",")}M`;
  if (n >= 10_000) return `${Math.floor(n / 1000)}k`;
  return (Math.floor(n / 100) * 100).toLocaleString("nb-NO");
}

export function creatorSeoTitle(c: SeoCreator, locale: SeoLocale): string {
  const w = SEO_WHO[locale];
  // A real name is worth leading with only when it is a full name ("Olivia" or "Lykke og Rasmus" is not).
  const fullName = c.realName && /\S\s+\S/.test(c.realName) && !/\s(og|och)\s/.test(c.realName) ? c.realName : null;
  const count = c.twitchStats?.followers ? `${compactFollowers(c.twitchStats.followers)} ${w.followers}` : null;
  // Longest first. The channel name is often what people search ("mrsavage", "laeppa"),
  // so "norsk streamer" is dropped before the channel name is.
  const tails = count ? [`${w.kind}, ${count}`, count] : [w.kind];
  const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const heads = fullName
    ? [squash(fullName) === squash(c.name) ? fullName : `${fullName} (${c.name})`, fullName]
    : [c.name];
  for (const head of heads)
    for (const tail of tails)
      for (const t of [`${head}: ${tail} | Beta Ads`, `${head}: ${tail}`]) if (t.length <= SEO_TITLE_MAX) return t;
  return `${heads[heads.length - 1]}: ${w.kind}`;
}

function fitSentences(head: string, text: string): string {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  let out = head;
  for (const s of sentences) {
    const next = `${out} ${s}`;
    if (next.length > SEO_DESC_MAX) break;
    out = next;
  }
  return out;
}

export function creatorSeoDescription(c: SeoCreator): string {
  if (c.seoDescription) return c.seoDescription;
  const withMeta = fitSentences(`${c.name}: ${c.meta}.`, c.blurb);
  if (withMeta.length >= SEO_DESC_MIN) return withMeta;
  const withoutMeta = fitSentences(`${c.name}:`, c.blurb);
  return withoutMeta.length > withMeta.length ? withoutMeta : withMeta;
}
