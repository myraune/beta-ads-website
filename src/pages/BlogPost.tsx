import React, { useEffect, useMemo, useState, lazy, Suspense } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { ArrowLeft, Calendar, Clock, Tag, Share2, Twitter, Linkedin, Facebook, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getBlogPostBySlug,
  getRelatedPosts,
  ensureLocaleLoaded,
  isLocaleLoaded,
  type BlogPost,
} from "@/data/blogPosts";
import { getBlogPostMetaBySlug, blogPostsMeta } from "@/data/blogPostsMeta";
import { isIndexableBlogSlug } from "@/data/blogIndexing";
import { getBlogImage } from "@/lib/blogImage";
import { SEO, type PageLocale } from "@/components/SEO";
import { resolvePostLocale, formatPostDate, blogUiLabels } from "@/lib/blogLocale";
import { SocialIcon } from "@/components/blog/SocialIcon";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { TableOfContents, dashboardTocItems } from "@/components/blog/TableOfContents";
import { StickyCTA, StreamerStickyCTA, InlineCTA, StreamerInlineCTA } from "@/components/blog/StickyCTA";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";


// Auto-generate TOC items from markdown content
/** Markdown renderers for a post body, shared by the standard layout and the
    clip-analytics page, which shows its article under the dashboard. */
const markdownComponents: Components = {
  h2: ({ children }) => {
    const text = String(children).replace(/[*_`\[\]]/g, "").trim();
    const id = text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 60);
    return (
      <h2 id={id} className="text-2xl md:text-3xl font-bold text-foreground mt-14 mb-5 pb-3 border-b border-border/50 scroll-mt-24">
        {children}
      </h2>
    );
  },
  h3: ({ children }) => {
    const text = String(children).replace(/[*_`\[\]]/g, "").trim();
    const id = text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 60);
    return (
      <h3 id={id} className="text-xl md:text-2xl font-semibold text-foreground mt-10 mb-4 scroll-mt-24">
        {children}
      </h3>
    );
  },
  p: ({ children, node }) => {
    // A standalone markdown image parses to <p><img></p>, but the
    // img renderer below emits a <figure> (block-level), which is
    // invalid inside <p> and triggers a DOM-nesting/hydration error.
    // Unwrap paragraphs whose only meaningful child is an image so
    // the <figure> renders as a valid block-level sibling.
    const kids = node?.children ?? [];
    const meaningful = kids.filter(
      (c) => c.type !== "text" || c.value.trim() !== ""
    );
    if (
      meaningful.length === 1 &&
      meaningful[0].type === "element" &&
      meaningful[0].tagName === "img"
    ) {
      return <>{children}</>;
    }
    return (
      <p className="text-base md:text-lg text-foreground/80 leading-relaxed mb-5">
        {children}
      </p>
    );
  },
  ul: ({ children }) => (
    <ul className="list-disc pl-6 space-y-2.5 text-foreground/80 mb-5 text-base md:text-lg">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 space-y-2.5 text-foreground/80 mb-5 text-base md:text-lg">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-foreground/80 leading-relaxed">{children}</li>
  ),
  strong: ({ children }) => (
    <strong className="text-foreground font-semibold">{children}</strong>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-6 px-5 py-4 bg-primary/10 border-l-4 border-primary rounded-r-xl text-foreground/90 italic text-lg">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => {
    // File downloads (PDF etc.) must be plain anchors - React
    // Router would intercept the path and 404 on a client route.
    const isFile = /\.(pdf|zip|pptx?|docx?|xlsx?)$/i.test(href ?? "");
    if (href?.startsWith("/") && !isFile) {
      return <Link to={href} className="text-primary font-medium underline underline-offset-2 hover:text-primary/80 transition-colors">{children}</Link>;
    }
    return <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary font-medium underline underline-offset-2 hover:text-primary/80 transition-colors">{children}</a>;
  },
  img: ({ src, alt }) => {
    return (
      <figure className="my-8 -mx-4 sm:mx-0">
        <img
          src={src}
          alt={alt || ""}
          className="w-full rounded-xl object-cover shadow-md"
          style={{ maxHeight: "480px" }}
        />
        {alt && (
          <figcaption className="mt-2 text-center text-sm text-muted-foreground italic px-4">
            {alt}
          </figcaption>
        )}
      </figure>
    );
  },
  table: ({ children }) => (
    <div className="overflow-x-auto my-8 rounded-xl border border-border shadow-sm">
      <table className="w-full border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-muted/60">{children}</thead>
  ),
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => (
    <tr className="border-b border-border/50 even:bg-muted/20 hover:bg-muted/40 transition-colors">
      {children}
    </tr>
  ),
  th: ({ children }) => (
    <th className="text-left py-3.5 px-5 text-foreground font-semibold text-sm uppercase tracking-wide">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="py-3.5 px-5 text-foreground/80 text-sm md:text-base">
      {children}
    </td>
  ),
};

function extractTocFromMarkdown(content: string) {
  const headingRegex = /^(#{2,3})\s+(.+)$/gm;
  const items: { id: string; title: string; level: number }[] = [];
  let match;
  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length;
    const title = match[2].replace(/[*_`\[\]]/g, "").trim();
    const id = title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 60);
    items.push({ id, title, level });
  }
  return items;
}

const TwitchStatsDashboard = lazy(() => import("@/components/blog/TwitchStatsDashboard"));
const NorwegianStreamersDashboard = lazy(() => import("@/components/blog/NorwegianStreamersDashboard"));
const TopGamesDashboard = lazy(() => import("@/components/blog/TopGamesDashboard"));
const NordicMarketDashboard = lazy(() => import("@/components/blog/NordicMarketDashboard"));
const PlatformComparisonDashboard = lazy(() => import("@/components/blog/PlatformComparisonDashboard"));
const AdvertisingBenchmarksDashboard = lazy(() => import("@/components/blog/AdvertisingBenchmarksDashboard"));
const SwedishStreamersDashboard = lazy(() => import("@/components/blog/SwedishStreamersDashboard"));
const FinnishStreamersDashboard = lazy(() => import("@/components/blog/FinnishStreamersDashboard"));
const GloriousCaseStudy = lazy(() => import("@/components/blog/GloriousCaseStudy"));
const GokstadCaseStudy = lazy(() => import("@/components/blog/GokstadCaseStudy"));
const ClippingEconomyDashboard = lazy(() => import("@/components/blog/ClippingEconomyDashboard"));
const TwitchAnalyticsToolsDashboard = lazy(() => import("@/components/blog/TwitchAnalyticsToolsDashboard"));
const NorskeStreamere2026 = lazy(() => import("@/components/blog/NorskeStreamere2026"));
const SvenskaStreamare2026 = lazy(() => import("@/components/blog/SvenskaStreamare2026"));
const DanskeStreamere2026 = lazy(() => import("@/components/blog/DanskeStreamere2026"));
const SuomalaisetStriimaajat2026 = lazy(() => import("@/components/blog/SuomalaisetStriimaajat2026"));
const ClipAnalyticsDashboard = lazy(() => import("@/components/blog/ClipAnalyticsDashboard"));
const TwitchApril2026Overhaul = lazy(() => import("@/components/blog/TwitchApril2026Overhaul"));
const HowTwitchAdvertisingWorks = lazy(() => import("@/components/blog/HowTwitchAdvertisingWorks"));
const AdBlockerCrisis = lazy(() => import("@/components/blog/AdBlockerCrisis"));
const TwitchCapCut = lazy(() => import("@/components/blog/TwitchCapCut"));
const FremtidensVerdiskaper = lazy(() => import("@/components/blog/FremtidensVerdiskaper"));
const VppLaunch = lazy(() => import("@/components/blog/VppLaunch"));
const AtlasAccelerator = lazy(() => import("@/components/blog/AtlasAccelerator"));
const StreamerUniversity2026 = lazy(() => import("@/components/blog/StreamerUniversity2026"));
const GtaViNordicPlaybook = lazy(() => import("@/components/blog/GtaViNordicPlaybook"));

/** hasDashboard keys that render a bespoke full-width editorial page. */
const RICH_EDITORIAL = ["twitch-april-2026", "how-twitch-advertising-works", "ad-blocker-crisis", "streamer-university-2026", "gta-vi-nordic-playbook", "twitch-capcut", "fremtidens-verdiskaper", "vpp-launch", "atlas-accelerator"];

/** Dashboard posts (sidebar layout) that also render their article body below the charts. */
const BODY_UNDER_DASHBOARD = ["twitch-stats"];

/** hasDashboard-verdier som bruker det fullbredde, header-løse roundup-oppsettet. */
const STREAMER_ROUNDUPS = ["norske-streamere", "svenska-streamare", "danske-streamere", "suomalaiset-striimaajat"];

/**
 * Outer loader. Localized post bodies live in per-locale chunks that load on
 * demand, so a non-English post is not in blogPosts on first render. The meta
 * file is tiny and always loaded, so it resolves the locale (and whether the
 * slug exists at all) before any body is fetched.
 *
 * This is deliberately a separate component from the view below. Doing the
 * loading inline meant an early return sat above later hooks, which broke the
 * rules of hooks and threw React error #310 as soon as the post arrived. Here
 * the view only ever mounts with a real post, so its hook order never changes.
 */
const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const meta = slug ? getBlogPostMetaBySlug(slug) : undefined;
  const neededLocale = meta?.locale ?? "en";
  const [localeReady, setLocaleReady] = useState(() => isLocaleLoaded(neededLocale));

  useEffect(() => {
    let cancelled = false;
    if (isLocaleLoaded(neededLocale)) {
      setLocaleReady(true);
      return;
    }
    setLocaleReady(false);
    ensureLocaleLoaded(neededLocale).then(() => {
      if (!cancelled) setLocaleReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [neededLocale, slug]);

  const post = slug && localeReady ? getBlogPostBySlug(slug) : undefined;

  useEffect(() => {
    // Only bounce once the locale has actually loaded, otherwise every
    // localized post would redirect to /blog while its chunk was still in
    // flight. An unknown slug has no meta, so it can bounce immediately.
    if (slug && !meta) { navigate("/blog", { replace: true }); return; }
    if (!localeReady) return;
    if (!post) navigate("/blog", { replace: true });
  }, [post, meta, slug, localeReady, navigate]);

  if (!post) {
    // Marker the prerenderer waits on, so a capture never freezes mid-load.
    return <div data-post-loading="true" aria-busy="true" />;
  }

  return <BlogPostView post={post} slug={slug!} />;
};

const BlogPostView: React.FC<{ post: BlogPost; slug: string }> = ({ post, slug }) => {
  const relatedPosts = getRelatedPosts(slug, 3);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isLightTheme = !mounted || resolvedTheme !== "dark";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const isStreamerPost = post.category === "Streamer Guide";
  // Editorial "Sources" credit row - only for posts that cite specific
  // named third-party reports/platforms with a real, already-cleared logo
  // asset available (currently just the Dentsu report piece). Not shown
  // site-wide since most posts don't have a matching cleared logo.
  const isDentsuGamingReport = post.translationGroup === "dentsu-2025-gaming-trends-report-nordic-twitch-advertising";
  const postLocale = resolvePostLocale(post);
  const uiLabels = blogUiLabels(postLocale);
  const UPDATED_LABEL: Record<string, string> = { en: "Updated", no: "Oppdatert", sv: "Uppdaterad", da: "Opdateret", fi: "Päivitetty" };
  const displayDate = post.modifiedISO
    ? `${UPDATED_LABEL[postLocale] ?? UPDATED_LABEL.en} ${formatPostDate(post.modifiedISO, postLocale)}`
    : formatPostDate(post.dateISO, postLocale);
  // hreflang cluster: link every language version of this article (posts that
  // share a translationGroup) so Google serves the right language per country.
  // Read from blogPostsMeta, not blogPosts: blogPosts only holds the locales
  // loaded so far, so the English page listed only itself and each translation
  // listed only English and itself, and Google ignores non-reciprocal sets.
  // x-default is the English version (or the group's original when there is
  // no English one), the same on every page of the cluster.
  const translationAlternates = useMemo(() => {
    if (!post.translationGroup) return undefined;
    // Noindexed versions are not alternates: hreflang only links indexable pages.
    if (!isIndexableBlogSlug(post.slug)) return undefined;
    const cluster = blogPostsMeta.filter(
      (p) => p.translationGroup === post.translationGroup && isIndexableBlogSlug(p.slug)
    );
    if (cluster.length < 2) return undefined;
    const xDefault = cluster.find((p) => resolvePostLocale(p) === "en") ?? cluster[0];
    return [
      ...cluster.map((p) => ({ hreflang: resolvePostLocale(p), href: `/blog/${p.slug}` })),
      { hreflang: "x-default" as const, href: `/blog/${xDefault.slug}` },
    ];
  }, [post.translationGroup, post.slug]);
  // Resolve through getBlogImage so OG/JSON-LD/related cards honor the screenshot
  // blocklist exactly like the hero does (swaps suppressed screenshots for a
  // brand photo). Without this, ~10 blocklisted posts showed a brand photo in
  // the hero but the raw bad screenshot in social previews + related cards.
  const resolvedImage = getBlogImage(post);
  const seoTitle = post.seoTitle[postLocale] || post.seoTitle.en;
  const seoDescription = post.seoDescription[postLocale] || post.seoDescription.en;
  const seoKeywords = post.seoKeywords[postLocale] || post.seoKeywords.en;
  // Use the later of the post's own publish date and the last site-wide update
  // (schema overhaul, internal-link additions, etc.) so dateModified / sitemap
  // lastmod signals are consistent.
  const GLOBAL_MODIFIED = "2026-05-11";
  const dateModified = [post.dateISO, post.modifiedISO ?? "", GLOBAL_MODIFIED].sort().pop()!;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleShare = (platform: string) => {
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    };
    window.open(urls[platform], "_blank", "noopener,noreferrer,width=600,height=400");
  };

  const autoTocItems = useMemo(() => extractTocFromMarkdown(post.content), [post.content]);
  const tocItems = post.hasDashboard
    ? [
        ...(dashboardTocItems[post.hasDashboard] || []),
        ...(BODY_UNDER_DASHBOARD.includes(post.hasDashboard) ? autoTocItems : []),
      ]
    : autoTocItems;
  const isStreamerRoundup = !!post.hasDashboard && STREAMER_ROUNDUPS.includes(post.hasDashboard);
  // Rich editorial posts render full-width with their own hero (no sidebar/header).
  const richEditorial = !!post.hasDashboard && RICH_EDITORIAL.includes(post.hasDashboard);
  const wideLayout = post.hasDashboard === "twitch-analytics-tools" || post.hasDashboard === "clip-analytics" || isStreamerRoundup || richEditorial;
  // Posts that render their own editorial header (so we suppress the generic one).
  const customLayout = isStreamerRoundup || richEditorial;

  return (
    <>
      <ReadingProgress />
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonical={`/blog/${post.slug}`}
        ogType="article"
        ogImage={resolvedImage}
        ogImageAlt={post.title}
        articlePublishedTime={post.dateISO}
        articleModifiedTime={dateModified}
        locale={postLocale}
        alternates={translationAlternates}
        noindex={!isIndexableBlogSlug(post.slug)}
        noindexFollow
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": `https://beta-ads.no/blog/${post.slug}#article`,
            "headline": post.title,
            "description": seoDescription,
            "image": resolvedImage.startsWith("http") ? resolvedImage : `https://beta-ads.no${resolvedImage}`,
            "datePublished": post.dateISO,
            "dateModified": dateModified,
            "author": {
              "@type": "Organization",
              "name": "Beta Ads",
              "url": "https://beta-ads.no",
              "sameAs": ["https://www.linkedin.com/company/beta-ads-nordics/", "https://discord.gg/tSmM6XMEkn"]
            },
            "publisher": {
              "@type": "Organization",
              "name": "Beta Ads",
              "logo": {
                "@type": "ImageObject",
                "url": "https://beta-ads.no/brand/beta-ads-logo-512.png",
                "width": 512,
                "height": 512
              }
            },
            "mainEntityOfPage": { "@type": "WebPage", "@id": `https://beta-ads.no/blog/${post.slug}` },
            "isPartOf": { "@id": "https://beta-ads.no/#website" },
            "keywords": seoKeywords.join(", "),
            "inLanguage": postLocale,
            "wordCount": post.content.split(/\s+/).length,
            "articleSection": post.category
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://beta-ads.no/" },
              { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://beta-ads.no/blog" },
              { "@type": "ListItem", "position": 3, "name": post.title, "item": `https://beta-ads.no/blog/${post.slug}` }
            ]
          }
        ]}
      />

      <div className="pt-16 lg:pt-20 overflow-x-clip">
        <article>
          {/* Hero image - full width */}
          {!post.hasDashboard && (
            <div className="relative w-full h-48 md:h-72 lg:h-[360px] overflow-hidden bg-muted">
              {/* fetchpriority="high": this is the LCP element on blog post pages - signals browser to load it early, improving Core Web Vitals score */}
              <img
                src={resolvedImage}
                alt={post.title}
                className="w-full h-full object-cover"
                decoding="async"
              />
            </div>
          )}

          <div className={`${wideLayout ? 'max-w-[1400px]' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8`}>
            {/* Back link */}
            <div className="py-6">
              <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="w-4 h-4" /> {uiLabels.backToBlog}
              </Link>
            </div>

            {/* Header (suppressed for posts that render their own editorial header) */}
            {!customLayout && (
            <div className={`${post.hasDashboard ? '' : 'max-w-4xl'} mb-10`}>
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-sm px-3 py-0.5">{post.category}</Badge>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{displayDate}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{post.readTime}</span>
                </div>
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-5 leading-tight">{post.title}</h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed border-l-4 border-primary/30 pl-4">{post.excerpt}</p>

              {isDentsuGamingReport && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-6 pt-6 border-t border-border/50 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/70">Sources</span>
                  <img
                    src="/lovable-uploads/logo-dentsu.png"
                    alt="Dentsu"
                    className={`h-3.5 w-auto object-contain ${isLightTheme ? "brightness-0 opacity-50" : "brightness-0 invert opacity-50"}`}
                  />
                  <span className="w-px h-3 bg-border" aria-hidden="true" />
                  <span className="inline-flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5"><SocialIcon label="Twitch" className="w-3.5 h-3.5 text-muted-foreground" />Twitch</span>
                    <span className="inline-flex items-center gap-1.5"><SocialIcon label="YouTube" className="w-3.5 h-3.5 text-muted-foreground" />YouTube</span>
                    <span className="inline-flex items-center gap-1.5"><SocialIcon label="Kick" className="w-3.5 h-3.5 text-muted-foreground" />Kick</span>
                  </span>
                </div>
              )}
            </div>
            )}

            {/* Wide layout: no sidebar, full width dashboard */}
            {wideLayout ? (
              <div className="pb-12">
                <Suspense fallback={<div className="text-center py-12 text-muted-foreground">{uiLabels.loadingDashboard}</div>}>
                  {post.hasDashboard === "twitch-analytics-tools" && <TwitchAnalyticsToolsDashboard />}
                  {post.hasDashboard === "clip-analytics" && <ClipAnalyticsDashboard />}
                  {post.hasDashboard === "norske-streamere" && <NorskeStreamere2026 />}
                  {post.hasDashboard === "svenska-streamare" && <SvenskaStreamare2026 />}
                  {post.hasDashboard === "danske-streamere" && <DanskeStreamere2026 />}
                  {post.hasDashboard === "suomalaiset-striimaajat" && <SuomalaisetStriimaajat2026 />}
                  {post.hasDashboard === "twitch-april-2026" && <TwitchApril2026Overhaul />}
                  {post.hasDashboard === "how-twitch-advertising-works" && <HowTwitchAdvertisingWorks />}
                  {post.hasDashboard === "ad-blocker-crisis" && <AdBlockerCrisis />}
                  {post.hasDashboard === "streamer-university-2026" && <StreamerUniversity2026 />}
                  {post.hasDashboard === "gta-vi-nordic-playbook" && (
                    <GtaViNordicPlaybook lang={post.locale === "no" ? "no" : "en"} />
                  )}
                  {post.hasDashboard === "twitch-capcut" && <TwitchCapCut />}
                  {post.hasDashboard === "fremtidens-verdiskaper" && <FremtidensVerdiskaper />}
                  {post.hasDashboard === "vpp-launch" && <VppLaunch lang={post.locale === "no" ? "no" : "en"} />}
                  {post.hasDashboard === "atlas-accelerator" && <AtlasAccelerator lang={post.locale === "no" ? "no" : "en"} />}
                </Suspense>
                {/* The dashboard is an iframe, so its text belongs to /clip-analytics-preview.
                    Without this the article (EN, NO, SV, DA, FI) was never rendered and
                    the prerendered page held only its header, ~200 words. */}
                {post.hasDashboard === "clip-analytics" && (
                  <div className="max-w-2xl mt-12">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                      {post.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            ) : (
            /* Content + Sidebar */
            <div className="flex gap-10 xl:gap-14 pb-12">
              <div className="flex-1 min-w-0">
                {post.hasDashboard ? (
                  <>
                  <Suspense fallback={<div className="text-center py-12 text-muted-foreground">{uiLabels.loadingDashboard}</div>}>
                    {post.hasDashboard === "twitch-stats" && <TwitchStatsDashboard />}
                    {post.hasDashboard === "norwegian-streamers" && <NorwegianStreamersDashboard />}
                    {post.hasDashboard === "top-games" && <TopGamesDashboard />}
                    {post.hasDashboard === "nordic-market" && <NordicMarketDashboard />}
                    {post.hasDashboard === "platform-comparison" && <PlatformComparisonDashboard />}
                    {post.hasDashboard === "ad-benchmarks" && <AdvertisingBenchmarksDashboard />}
                    {post.hasDashboard === "swedish-streamers" && <SwedishStreamersDashboard />}
                    {post.hasDashboard === "finnish-streamers" && <FinnishStreamersDashboard />}
                    {post.hasDashboard === "glorious-case-study" && <GloriousCaseStudy />}
                    {post.hasDashboard === "gokstad-case-study" && <GokstadCaseStudy />}
                    {post.hasDashboard === "clipping-economy" && <ClippingEconomyDashboard />}
                  </Suspense>
                  {/* The dashboard carries the charts; the sourced article in
                      post.content was never rendered, so the prerendered page held
                      ~450 words. It renders below the charts, like clip-analytics. */}
                  {BODY_UNDER_DASHBOARD.includes(post.hasDashboard) && (
                    <div className="max-w-none mt-12">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                        {post.content}
                      </ReactMarkdown>
                    </div>
                  )}
                  {/* The sidebar CTA is desktop only. */}
                  {isStreamerPost ? <StreamerInlineCTA language={postLocale} /> : <InlineCTA language={postLocale} />}
                  </>
                ) : (
                  <div className="max-w-none">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={markdownComponents}
                    >
                      {post.content}
                    </ReactMarkdown>

                    {isStreamerPost ? (
                      <StreamerInlineCTA language={postLocale} />
                    ) : (
                      <InlineCTA language={postLocale} />
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar - always visible on desktop */}
              <aside className="hidden lg:block w-72 xl:w-80 shrink-0">
                <div className="sticky top-24 flex flex-col gap-6 max-h-[calc(100vh-8rem)] overflow-y-auto">
                  {tocItems.length > 0 && <TableOfContents items={tocItems} />}
                  {isStreamerPost ? (
                    <StreamerStickyCTA language={postLocale} />
                  ) : (
                    <StickyCTA language={postLocale} />
                  )}
                </div>
              </aside>
            </div>
            )}

            {/* Tags + Share */}
            <div className="border-t border-border/50 pt-8 pb-12">
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <Tag className="w-4 h-4 text-muted-foreground" />
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <Share2 className="w-4 h-4" />{uiLabels.share}
                </span>
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => handleShare("twitter")} aria-label="Share on X (Twitter)"><Twitter className="w-4 h-4" /></Button>
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => handleShare("linkedin")} aria-label="Share on LinkedIn"><Linkedin className="w-4 h-4" /></Button>
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => handleShare("facebook")} aria-label="Share on Facebook"><Facebook className="w-4 h-4" /></Button>
              </div>
            </div>
          </div>
        </article>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <section className="py-16 lg:py-20 px-4 border-t border-border">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-light tracking-tight text-foreground mb-8 text-center">{uiLabels.relatedArticles}</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedPosts.map((relatedPost) => (
                  <Link key={relatedPost.id} to={`/blog/${relatedPost.slug}`} className="group bg-card rounded-2xl overflow-hidden shadow-lg shadow-black/10 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500">
                    <div className="relative h-44 overflow-hidden">
                      <img src={getBlogImage(relatedPost)} alt={relatedPost.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute top-3 left-3">
                        <span className="bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-1 rounded-full text-xs font-medium">{relatedPost.category}</span>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{formatPostDate(relatedPost.dateISO, resolvePostLocale(relatedPost))}</span>
                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{relatedPost.readTime}</span>
                      </div>
                      <h3 className="text-base font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">{relatedPost.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{relatedPost.excerpt}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

      </div>
    </>
  );
};

export default BlogPostPage;
