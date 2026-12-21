import React from "react";
import { Link } from "react-router-dom";
import { MarketingPageLayout } from "@/components/layout/MarketingPageLayout";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { ArrowRight, Monitor, Zap, Eye, MessageSquare, Shield, Users, BarChart3, TrendingUp, Gamepad2, Music, Mic, Trophy, Sword, Car, Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MascotBand } from "@/components/sections/MascotBand";


const stats = [
  { value: "37,599", label: "Streamers in Explorer, active and open to collabs" },
  { value: "3M+", label: "Completed Views Delivered" },
  { value: "90 min", label: "Avg. Session" },
  { value: "0%", label: "Ad Block Rate" },
];

const formats = [
  { icon: Monitor, title: "Static Overlay", desc: "Persistent branded graphic displayed throughout the stream. Always visible, always on brand. Best for awareness campaigns." },
  { icon: Zap, title: "Animated Overlay", desc: "Motion graphics triggered by game events or on schedule. Attention-catching without interrupting the stream content." },
  { icon: MessageSquare, title: "AI Voice-Triggered", desc: "Appears when the streamer naturally mentions your brand - powered by real-time voice recognition." },
  { icon: Eye, title: "Rich Media", desc: "Interactive full-screen branded content. Video, animation, clickable elements. The most immersive format." },
];

const why = [
  { icon: Shield, title: "Bypasses ad blockers", desc: "Rendered inside the stream itself - not browser-injected. Ad blockers have nothing to detect." },
  { icon: TrendingUp, title: "90-minute sessions", desc: "Twitch viewers average 90+ minutes per session. Your brand gets sustained, repeated exposure." },
  { icon: Users, title: "Gen Z native", desc: "73% of Twitch's audience is 18–34. The generation traditional media can't reach." },
  { icon: BarChart3, title: "Real-time analytics", desc: "Views, exposure time, chat mentions, CTR - tracked live. Full report delivered post-campaign." },
];

const categories = [
  { icon: Sword, label: "FPS & Shooters", streamers: "9,200+" },
  { icon: Trophy, label: "Esports & Tournaments", streamers: "4,100+" },
  { icon: Gamepad2, label: "RPG & Open World", streamers: "7,400+" },
  { icon: Car, label: "Sports & Racing", streamers: "3,800+" },
  { icon: Mic, label: "Just Chatting", streamers: "6,300+" },
  { icon: Music, label: "Music & DJ", streamers: "2,100+" },
  { icon: Globe2, label: "IRL & Travel", streamers: "1,900+" },
  { icon: Monitor, label: "Other & Variety", streamers: "4,200+" },
];

const TwitchAdvertising: React.FC = () => {
  const { ref: formatsRef, isVisible: formatsVisible } = useScrollAnimation();
  const { ref: mockupRef, isVisible: mockupVisible } = useScrollAnimation();
  const { ref: whyRef, isVisible: whyVisible } = useScrollAnimation();
  const { ref: catRef, isVisible: catVisible } = useScrollAnimation();
  const { ref: caseRef, isVisible: caseVisible } = useScrollAnimation();
  const { ref: howRef, isVisible: howVisible } = useScrollAnimation();
  const { ref: faqRef, isVisible: faqVisible } = useScrollAnimation();

  return (
    <MarketingPageLayout
      seo={{
        title: "Twitch Advertising Agency: Norway and the Nordics | Beta Ads",
        description: "Beta Ads is a Norwegian Twitch advertising agency running native overlays with 39,000+ streamers in Streamer Explorer. Ads that bypass ad blockers.",
        canonical: "/twitch-advertising",
        jsonLd: [
          { "@context": "https://schema.org", "@type": "Service", "@id": "https://beta-ads.no/twitch-advertising#service", name: "Twitch Advertising Agency - Beta Ads", serviceType: "Twitch advertising agency", description: "Native overlay ads on Twitch streams. 0% adblock rate, CTRs up to 9.12%. Managed campaigns from brief to broadcast.", provider: { "@id": "https://beta-ads.no/#organization" }, areaServed: ["Norway", "Sweden", "Denmark", "Finland"], url: "https://beta-ads.no/twitch-advertising" },
          { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://beta-ads.no/" }, { "@type": "ListItem", position: 2, name: "Twitch Advertising", item: "https://beta-ads.no/twitch-advertising" }] },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [
            { "@type": "Question", name: "How much does Twitch advertising cost in Norway?", acceptedAnswer: { "@type": "Answer", text: "The blended effective CPM on a managed Nordic Twitch campaign is roughly 100 to 300 kr per 1,000 verified impressions, with the final figure depending on campaign scope, number of streamers, and duration. There are no long-term contracts. See the full breakdown at /twitch-advertising-cost or contact us for a custom quote." } },
            { "@type": "Question", name: "How do Twitch overlay ads bypass ad blockers?", acceptedAnswer: { "@type": "Answer", text: "Overlay ads are rendered inside the stream itself, not injected by the browser. Ad blockers target browser-injected ad elements - they have nothing to detect or remove when the ad is part of the stream feed." } },
            { "@type": "Question", name: "How is this different from Twitch's own pre-roll ads?", acceptedAnswer: { "@type": "Answer", text: "Twitch pre-rolls and mid-rolls interrupt the stream and are blocked by most ad blockers. Beta Ads overlay ads appear as branded graphics within the live stream - no interruption, 0% adblock impact, and sustained exposure throughout the session." } },
            { "@type": "Question", name: "What results can I expect from Twitch advertising in the Nordics?", acceptedAnswer: { "@type": "Answer", text: "Our verified campaign data shows CTRs between 0.72% and 4.48% across campaigns for Samsung, Shure, Komplett, and NKI. Impressions typically range from 100,000 to 1M+ depending on campaign duration and streamer reach." } },
            { "@type": "Question", name: "How long does it take to launch a Twitch campaign?", acceptedAnswer: { "@type": "Answer", text: "From brief to broadcast in as little as 5 business days. We handle streamer matching, creative production, and deployment. You review and approve the streamer list and final artwork before anything goes live." } },
            { "@type": "Question", name: "Can I target specific game categories or audiences on Twitch?", acceptedAnswer: { "@type": "Answer", text: "Yes. You can target by game category (FPS, RPG, sports, Just Chatting, etc.), streaming schedule, audience demographics, and viewer location at country level across Norway, Sweden, Finland, and Denmark." } },
          ] },
        ],
      }}
      cta={{
        heading: "Ready to advertise on Twitch?",
        subtext: "Book a free demo call and we'll show you what your brand looks like live on Nordic Twitch streams.",
        primaryLabel: "Book a Demo",
        primaryHref: "/demo",
        secondaryLabel: "See case studies",
        secondaryHref: "/case-studies",
      }}
    >

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-36 pb-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-foreground/[0.04] text-foreground backdrop-blur-sm mb-7">
              <img src="/lovable-uploads/platform-twitch.png" alt="Twitch" className="h-3.5 w-auto" />
              Twitch Advertising
            </span>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.05] mb-6 tracking-tight">
              Native ads
              <br /><span className="hl">inside Twitch</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-10 max-w-lg">
              Overlay ads that bypass ad blockers, reach Gen Z during 90-minute sessions, and come with a full report on every campaign.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 h-12">
                  Book a Demo <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link to="/case-studies">
                <Button size="lg" variant="ghost" className="text-foreground hover:bg-foreground/[0.06] rounded-full px-8 h-12 border border-border">
                  Case Studies
                </Button>
              </Link>
            </div>
          </div>

          {/* Stat strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px mt-20 border border-border rounded-2xl overflow-hidden bg-border">
            {stats.map((s) => (
              <div key={s.label} className="bg-card backdrop-blur-sm px-6 py-5">
                <div className="text-2xl font-bold text-foreground tracking-tight">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── What it looks like ── */}
      <section className="py-20 md:py-28 border-t border-border overflow-x-clip">
        <div ref={mockupRef} className={`max-w-7xl mx-auto px-6 lg:px-12 transition-all duration-700 ${mockupVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-3 block">In-Stream</span>
              <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground mb-5">
                Ads that live inside the stream - not around it
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6 max-w-md">
                Unlike banner ads placed beside the player or pre-roll video interruptions, <Link to="/glossary#overlay" className="underline underline-offset-4 text-foreground">overlay ads</Link> are rendered directly into the stream feed. Viewers see your brand as part of the content - not an interruption to skip.
                The full walkthrough of formats and measurement is in{" "}
                <Link to="/blog/how-twitch-advertising-works-2026" className="underline underline-offset-4 text-foreground">how Twitch advertising actually works in 2026</Link>.
              </p>
              <div className="space-y-3">
                {[
                  "Visible on every platform where viewers watch: browser, app, TV",
                  "Can't be blocked - rendered server-side into the video feed",
                  "Stays on screen for the full session, not just a 6-second slot",
                ].map((point, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
                    <p className="text-sm text-muted-foreground leading-relaxed">{point}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Real Twitch screenshot */}
            <div className="relative">
              <div className="rounded-xl overflow-hidden shadow-2xl shadow-black/40 border border-[#9146ff]/20">
                <img
                  src="/lovable-uploads/twitch-ad-example.jpg"
                  width={1400}
                  height={781}
                  alt="Real Twitch stream showing a live overlay ad"
                  className="w-full h-auto block"
                  loading="lazy"
                />
              </div>
              <p className="text-[10px] text-muted-foreground mt-2 text-right">Real Twitch stream - overlay ad visible bottom-left</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Ad Formats ── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div ref={formatsRef} className={`max-w-7xl mx-auto px-6 lg:px-12 transition-all duration-700 ${formatsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="mb-12">
            <span className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-3 block">Ad Formats</span>
            <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground">
              Four formats. All bypass ad blockers.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {formats.map((f) => (
              <div key={f.title} className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/30 hover:-translate-y-1 transition-all duration-300">
                <f.icon className="w-5 h-5 text-primary mb-4" />
                <h3 className="text-base font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Twitch ── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div ref={whyRef} className={`max-w-7xl mx-auto px-6 lg:px-12 transition-all duration-700 ${whyVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <span className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-3 block">Why Twitch</span>
              <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground mb-6">
                Where the next generation of consumers lives
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                Nordic Twitch communities are smaller and more tightly-knit than US or UK equivalents. A Norwegian streamer with 1,000 concurrent viewers has built a community where brand integrations carry genuine social weight - viewers trust creator recommendations at a rate traditional ads never achieve.
              </p>
              <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                Ad blockers strip pre-rolls and display ads, so traditional digital formats often miss this demographic. An overlay rendered inside the stream can't be blocked, which makes it the format that reliably reaches the Gen Z audience where they actually spend their time.
              </p>
              <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                Weighing Twitch against YouTube or Kick? Read{" "}
                <Link to="/blog/twitch-vs-youtube-gaming-2025" className="underline underline-offset-4 text-foreground">our platform comparison</Link>.
              </p>
              <div className="space-y-3">
                {[
                  "Ad blockers strip pre-rolls - an overlay rendered inside the stream can't be blocked",
                  "90+ minute average sessions - sustained brand exposure, not a 6-second skip",
                  "79% of Twitch viewers support ads that directly help their favorite creator",
                ].map((point, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                    <p className="text-sm text-muted-foreground leading-relaxed">{point}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4">
              {why.map((w) => (
                <div key={w.title} className="flex items-start gap-4 p-5 rounded-xl border border-border bg-card">
                  <w.icon className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-1">{w.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{w.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Content Categories ── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div ref={catRef} className={`max-w-7xl mx-auto px-6 lg:px-12 transition-all duration-700 ${catVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <span className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-3 block">Content Categories</span>
              <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground mb-5">
                Target by category, not just by platform
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6 max-w-md">
                Not all Twitch viewers are the same. A FPS gaming community responds to different brands than a Just Chatting lifestyle audience. Our targeting lets you select exactly the right streamer categories for your campaign goals.
              </p>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-md">
                Our Streamer Explorer covers 39,000+ streamers worldwide across Twitch, YouTube and Kick, filterable by country and language. You can target one Nordic market or run pan-Nordic campaigns from a single brief.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {categories.map((cat) => (
                <div key={cat.label} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/20 transition-colors">
                  <cat.icon className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{cat.label}</p>
                    <p className="text-xs text-muted-foreground">{cat.streamers} streamers</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Case Study Preview ── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div ref={caseRef} className={`max-w-7xl mx-auto px-6 lg:px-12 transition-all duration-700 ${caseVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="mb-10">
            <span className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-3 block">Results</span>
            <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground">
              Real campaigns. Real numbers.
            </h2>
          </div>
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Samsung case */}
            <Link
              to="/case-study/samsung"
              className="group rounded-2xl border border-border bg-card overflow-hidden block hover:border-primary/40 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative aspect-[16/9] overflow-hidden dark bg-[hsl(240_11%_5%)]">
                <img
                  src="/lovable-uploads/samsung-fold7-banner.jpg"
                  alt="Samsung Galaxy S25 Ultra campaign creative"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <span className="text-[10px] font-semibold bg-primary text-primary-foreground px-2 py-1 rounded-full">Samsung</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-base font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">Samsung Galaxy S25 Ultra - Norwegian Launch</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  Rich media overlay campaign across 43 Norwegian Twitch streamers, targeting gaming and tech audiences.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-2xl font-bold text-foreground tracking-tight">500K+</p>
                    <p className="text-xs text-muted-foreground">Completed views</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground tracking-tight">43</p>
                    <p className="text-xs text-muted-foreground">Streamers</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground tracking-tight">0%</p>
                    <p className="text-xs text-muted-foreground">Adblock impact</p>
                  </div>
                </div>
              </div>
            </Link>
            {/* Glorious case */}
            <Link
              to="/case-study/glorious"
              className="group rounded-2xl border border-border bg-card overflow-hidden block hover:border-primary/40 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative aspect-[16/9] overflow-hidden dark bg-[hsl(240_11%_5%)]">
                <video
                  src="/lovable-uploads/overlay-glorious.webm"
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label="Glorious Model O3 overlay creative as displayed on Nordic Twitch streams"
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4">
                  <span className="text-[10px] font-semibold bg-primary text-primary-foreground px-2 py-1 rounded-full">Glorious Gaming</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-base font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">Glorious Model O3 - Nordic Gaming Campaign</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  Localised rich media overlays promoting the Model O3 mouse across Finland, Norway and Sweden during peak gaming hours.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-2xl font-bold text-foreground tracking-tight">137K+</p>
                    <p className="text-xs text-muted-foreground">Total views</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground tracking-tight">25</p>
                    <p className="text-xs text-muted-foreground">Creators</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground tracking-tight">112</p>
                    <p className="text-xs text-muted-foreground">Categories</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>
          <div className="mt-8 text-center">
            <Link to="/case-studies">
              <Button variant="ghost" className="text-primary hover:text-primary rounded-full min-h-[44px]">
                View all case studies <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div ref={howRef} className={`max-w-7xl mx-auto px-6 lg:px-12 transition-all duration-700 ${howVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="mb-12">
            <span className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-3 block">Process</span>
            <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground">
              Brief to live in days, not weeks.
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Brief & Strategy", desc: "Tell us your goals, audience, and budget. We design a campaign strategy for the Nordic streaming market." },
              { step: "02", title: "Streamer Selection", desc: "We match your brand with the right streamers from the 37,599 streamers in our Explorer who are recently active and open to collaborations, filtered by audience, category, and engagement." },
              { step: "03", title: "Creative & Launch", desc: "Our team creates overlay creatives that fit naturally in streams. Campaigns go live across selected streamers simultaneously." },
              { step: "04", title: "Report & Iterate", desc: "Track performance in real time - views, exposure time, engagement, chat mentions. Full campaign report delivered post-campaign." },
            ].map((s, i) => (
              <div key={s.step} className="relative">
                {i < 3 && <div className="hidden md:block absolute top-4 left-full w-full h-px bg-border -translate-x-4" />}
                <div className="text-4xl font-light text-head-light mb-4 tracking-tighter">{s.step}</div>
                <h3 className="text-base font-semibold text-foreground mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Beta ── */}
      <MascotBand
        src="/lovable-uploads/beta-mascot-twitch.jpg"
        alt="Beta, the Beta Ads mascot, at a streaming desk lit in Twitch purple"
        variant="scene"
        eyebrow="Native, not pre-roll"
        heading="Your brand lives inside the stream"
        body="No skippable pre-roll and no banner nobody looks at. The overlay sits in the broadcast layout itself, the streamer reads the line in their own words, and the chat command stays in the title for the whole session."
        points={[
            "Overlay baked into the broadcast, so it survives into the VOD",
            "Read live by the streamer, in their voice, not off a script",
            "Tracked link and chat command checked on every channel, every day",
          ]}
        cta={{ label: "See what we check on every channel", to: "/campaign-compliance" }}
        flip={false}
      />

      {/* ── FAQ ── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div ref={faqRef} className={`max-w-3xl mx-auto px-6 lg:px-12 transition-all duration-700 ${faqVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground mb-3">Common questions</h2>
          <p className="text-sm text-muted-foreground mb-10">
            Want the numbers first?{" "}
            <Link to="/twitch-advertising-cost" className="text-primary font-medium hover:text-primary/80 transition-colors">
              See what Twitch advertising actually costs
            </Link>
            .
          </p>
          <div className="space-y-px">
            {[
              { q: "How much does Twitch advertising cost?", a: "The blended effective CPM on a managed Nordic campaign runs about 100 to 300 kr per 1,000 verified impressions, and the final number depends on scope, number of streamers, and duration. We offer flexible pricing with no long-term contracts. See our full cost breakdown at /twitch-advertising-cost, or contact us for a custom quote." },
              { q: "How do overlay ads bypass ad blockers?", a: "Overlay ads are rendered inside the stream itself as part of the video feed - not browser-injected elements. Ad blocking software has nothing to detect or remove." },
              { q: "Can I target specific countries or languages?", a: "Yes. Target by country (Norway, Sweden, Finland, Denmark), language, content category, audience size, and engagement metrics. Our Streamer Explorer covers 39,000+ streamers across Twitch, YouTube and Kick." },
              { q: "What results can I expect?", a: "It depends on the brief. Our published case studies show what named campaigns delivered, from about 100,000 to 800,185 completed views, each with a full report. Twitch sessions average 90+ minutes of sustained brand exposure." },
              { q: "Do I need to create the ad creatives?", a: "No. Our managed service includes creative production. We design overlay graphics that match your brand and fit naturally in livestream content." },
              { q: "What is the minimum number of streamers for a campaign?", a: "We run campaigns with as few as 5 streamers for focused niche campaigns, up to 100+ streamers for large brand awareness pushes. We'll recommend the right reach for your goal." },
              { q: "Can I approve which streamers carry my brand?", a: "Yes. You receive a shortlist of matched streamers before the campaign launches. You approve the final selection - no streamer goes live with your brand without your sign-off." },
            ].map((faq, i) => (
              <details key={i} className="group border-b border-border last:border-b-0">
                <summary className="flex items-center justify-between py-5 cursor-pointer text-sm font-medium text-foreground hover:text-primary transition-colors select-none">
                  {faq.q}
                  <ArrowRight className="w-4 h-4 shrink-0 ml-4 transition-transform group-open:rotate-90 text-muted-foreground" />
                </summary>
                <div className="pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

    </MarketingPageLayout>
  );
};

export default TwitchAdvertising;
