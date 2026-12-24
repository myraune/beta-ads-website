import React from "react";
import { brandInk } from "@/lib/brandInk";
import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";
import GokstadCaseStudy from "@/components/blog/GokstadCaseStudy";
import { ArrowLeft } from "lucide-react";

const CaseStudyGokstad: React.FC = () => {
  return (
    <>
      <SEO
        title="Gokstad Akademiet Twitch Case Study: 100K+ Completed Views | Beta Ads"
        description="How Gokstad Akademiet recruited IT students through native Twitch overlays with 22 creators, 100K+ views, and 1.22% CTR across 49 categories."
        canonical="/case-study/gokstad"
        ogType="article"
        articlePublishedTime="2025-06-01"
        articleModifiedTime="2026-11-02"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            "@id": "https://beta-ads.no/case-study/gokstad#article",
            "headline": "Gokstad Akademiet x Beta Ads: Student Recruitment Campaign",
            "description": "How Gokstad Akademiet recruited IT and design students through native Twitch stream overlays with 22 creators across 49 categories.",
            "url": "https://beta-ads.no/case-study/gokstad",
            "image": "https://beta-ads.no/og/og-home.jpg",
            "datePublished": "2026-02-26",
            "dateModified": "2026-11-02",
            "author": {
              "@type": "Organization",
              "name": "Beta Ads",
              "url": "https://beta-ads.no",
              "sameAs": ["https://www.linkedin.com/company/beta-ads-nordics/"],
            },
            "publisher": { "@type": "Organization", "name": "Beta Ads", "logo": {
                "@type": "ImageObject",
                "url": "https://beta-ads.no/brand/beta-ads-logo-512.png",
                "width": 512,
                "height": 512,
              } },
            "isPartOf": { "@id": "https://beta-ads.no/#website" }
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://beta-ads.no/" },
              { "@type": "ListItem", "position": 2, "name": "Case Studies", "item": "https://beta-ads.no/case-studies" },
              { "@type": "ListItem", "position": 3, "name": "Gokstad", "item": "https://beta-ads.no/case-study/gokstad" }
            ]
          }
        ]}
      />
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-28 md:pt-36 pb-20">
        <Link
          to="/case-studies"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to campaigns
        </Link>

        <div className="mb-6">
          <div className="flex items-center gap-4 mb-5">
            <div
              className="flex items-center justify-center rounded-xl border bg-background p-2.5"
              style={{ borderColor: "#0d2c5e33", boxShadow: "0 0 0 1px #0d2c5e1a" }}
            >
              <img
                src="/lovable-uploads/logo-gokstad.webp"
                alt="Gokstad Akademiet"
                className="logo-ink h-7 w-auto object-contain"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <span
                className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                style={{ color: brandInk("#b8212e") }}
              >
                Sandefjord · IT &amp; design academy · Recruitment
              </span>
              <span className="text-xs text-muted-foreground tracking-wide">
                Case Study · Autumn 2026 intake
              </span>
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.05] mb-6 tracking-tight max-w-3xl">
            Gokstad Akademiet × Beta Ads
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
            How Gokstad Akademiet recruited the next generation of IT and design
            students through native Twitch stream overlays.
          </p>
        </div>

        <div className="max-w-4xl"><GokstadCaseStudy /></div>
      </div>
    </>
  );
};

export default CaseStudyGokstad;
