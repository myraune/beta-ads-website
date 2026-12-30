import React, { useEffect, useState } from "react";
import { COMPARE_VISIBLE } from "@/data/competitors";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import { BOOKING_SHORT_LINK } from "@/components/BookingCalendar";
import "./home-final.css";
import "./final-chrome.css";
import "./home-overrides.css";
import { KickMark, TikTokMark, TwitchMark, YouTubeMark } from "./marks";
import { SantaHat } from "./xmas";

/* Nav, footer and shared bits of the final-platform design. The homepage ("/")
   renders them inside its own .bf root; every other route gets them from
   Layout (src/components/Layout.tsx), wrapped in .bf so the scoped styles apply.
   Markup mirrors ~/dev/beta-ads-home-v3/31-final-platform/index.html. */

// 384 px wide WebP of logo-color.png / logo-red-white.png (the PNGs stay for JSON-LD and OG images).
// The nav draws them at 95x23, so 384 px covers 4x screens; 35 KB + 33 KB of PNG became about 10 KB each on every page.
export const LOGO_LIGHT = "/lovable-uploads/logo-color-nav.webp"; // H_COLOR
export const LOGO_DARK = "/lovable-uploads/logo-red-white-nav.webp"; // H_RED+WHITE

/** Internal routes use the router, everything else is a plain anchor. */
export const A: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }> = ({ href, children, ...rest }) =>
  href.startsWith("/") ? (
    <Link to={href} {...rest}>
      {children}
    </Link>
  ) : (
    <a href={href} {...rest}>
      {children}
    </a>
  );

/** The site-wide booking link; ConversionTracker counts it as book_demo_click. */
export const BookDemo: React.FC<{ className?: string; children?: React.ReactNode }> = ({ className = "btn", children = "Book a demo" }) => (
  <a className={className} href={BOOKING_SHORT_LINK} data-cta="book" target="_blank" rel="noopener">
    {children}
  </a>
);

export const Arrow = () => <span aria-hidden="true">&rarr;</span>;

/** Theme switch on next-themes. Picking the OS look goes back to "system" so the
    page keeps following the Mac setting; the other look is saved (beta-theme). */
const ThemeSwitch: React.FC = () => {
  const { resolvedTheme, systemTheme, setTheme, forcedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    // Paint the new look on <html> right away (next-themes does the same a tick
    // later and saves it), so the browser has the finished page to fade to.
    const apply = () => {
      // No element may run its own colour transition during the switch (cards,
      // buttons and links have transition-colors); they would lag behind.
      const still = document.createElement("style");
      still.textContent = "*,*::before,*::after{transition:none!important}";
      document.head.appendChild(still);
      requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
      root.classList.remove("light", "dark");
      root.classList.add(next);
      root.style.colorScheme = next;
      setTheme(next === systemTheme ? "system" : next);
    };
    // One cross-fade of the whole page: every colour, gradient, logo and image
    // changes at the same moment instead of some parts fading and others snapping.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !reduce) doc.startViewTransition(apply);
    else apply();
  };
  // Pages with a forced theme (/streamers is always dark) have nothing to switch.
  if (forcedTheme) return null;
  return (
    <button className="theme" type="button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggle}>
      <svg className="theme__sun" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="3" />
        <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1" />
      </svg>
      <svg className="theme__moon" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M13.6 9.8A5.9 5.9 0 0 1 6.2 2.4a5.9 5.9 0 1 0 7.4 7.4z" />
      </svg>
    </button>
  );
};

/** Homepage section links: a plain hash on "/", "/#id" from any other page
    (ScrollToTop in App.tsx scrolls to the section once it has rendered). */
const HomeAnchor: React.FC<{ id: string; children: React.ReactNode; onClick?: () => void }> = ({ id, children, onClick }) => {
  const { pathname } = useLocation();
  return pathname === "/" ? (
    <a href={`#${id}`} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link to={`/#${id}`} onClick={onClick}>
      {children}
    </Link>
  );
};

/* "Platform" dropdown: the features a buyer checks, each linking to the page or
   homepage section that shows it, plus the three platforms it runs on. */
type NavItem = { t: string; d: string; to: string };
/* Grouped by the order a buyer meets them: pick streamers, launch, then read results. */
const PLATFORM_GROUPS: { h: string; items: NavItem[] }[] = [
  { h: "Plan", items: [
    { t: "Streamer Explorer", d: "Shortlist from a network of 75,000 creators", to: "/streamer-explorer" },
    { t: "Sponsor checker", d: "Free: every brand a Twitch streamer works with", to: "/twitch-sponsorship-checker" },
  ] },
  { h: "Run", items: [
    { t: "Campaign builder", d: "Overlay, chat command and poll in one flow", to: "/campaign-builder" },
    { t: "Virtual product placement", d: "New: your product inside the game scene", to: "/virtual-product-placement" },
    { t: "Livestream + clipping", d: "New: tested live, then clipped to TikTok, Reels and Shorts", to: "/livestream-clipping" },
    { t: "Programmatic deals", d: "Private deals on Adform and Magnite, bought in your DSP", to: "/programmatic" },
  ] },
  { h: "Measure", items: [
    { t: "Setup verification", d: "Every stream checked on air, every play clipped", to: "/campaign-compliance" },
    { t: "Brand safety", d: "Swearing detected, every language translated", to: "/brand-safety" },
    { t: "Chat tracking", d: "Brand mentions translated and scored", to: "/livestream-chat-engagement" },
    { t: "Reporting", d: "Live dashboard and a PDF you can forward", to: "/reporting" },
  ] },
];
const PLATFORM_CHANNELS: { t: string; to?: string; Mark: React.FC; isNew?: boolean }[] = [
  { t: "Twitch", to: "/twitch-advertising", Mark: TwitchMark },
  { t: "YouTube", to: "/youtube-advertising", Mark: YouTubeMark },
  { t: "Kick", to: "/kick-advertising", Mark: KickMark },
  { t: "TikTok Live", to: "/tiktok-live-advertising", Mark: TikTokMark, isNew: true },
];

/** Desktop dropdown: opens on hover and on keyboard focus, and on click for touch.
    The panel content gets a close() so a picked link shuts it, and `armed`, which
    turns true the first time the menu is hovered, focused or tapped. Media
    inside a panel waits for it: the panels sit in the DOM while hidden, so an
    image in one is fetched on page load (loading="lazy" does not hold back an
    image under visibility:hidden), and on a phone that shared the connection
    with the hero poster, the homepage LCP. */
const NavDropdown: React.FC<{ label: string; id: string; panelClass?: string; children: (close: () => void, armed: boolean) => React.ReactNode }> = ({ label, id, panelClass = "", children }) => {
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  // Also arm once the page has finished loading and gone quiet, so the media is
  // already there on the first open instead of an empty frame filling in.
  useEffect(() => {
    if (!window.matchMedia("(min-width: 1101px)").matches) return;
    let t = 0;
    const later = () => { t = window.setTimeout(() => setArmed(true), 2500); };
    if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
    return () => { window.removeEventListener("load", later); clearTimeout(t); };
  }, []);
  const close = () => setOpen(false);
  const arm = () => { if (!armed) setArmed(true); };
  return (
    <div
      className={`nav__dd${open ? " nav__dd--open" : ""}`}
      onMouseLeave={close}
      onPointerEnter={arm}
      onFocus={arm}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <button type="button" className="nav__dd-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {label}
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" /></svg>
      </button>
      <div id={id} className={`nav__dd-panel ${panelClass}`}>{children(close, armed)}</div>
    </div>
  );
};

/* "Solutions": who it is for (role), what they sell (industry, each pointing at a
   case from that industry) and where (market). The side card is one real case. */
const SOLUTIONS: NavItem[] = [
  { t: "For brands", d: "We run the campaign for you, brief to report", to: "/managed-campaigns" },
  { t: "For agencies", d: "Your own login to launch and resell campaigns", to: "/self-serve" },
  { t: "For marketing executives", d: "Livestream reported like the rest of the plan", to: "/for-marketing-executives" },
];
const INDUSTRIES: NavItem[] = [
  { t: "Consumer tech", d: "Samsung, Komplett, Shure, Glorious", to: "/case-study/samsung" },
  { t: "Education", d: "Kristiania, Gokstad, NKI", to: "/case-study/kristiania" },
  { t: "Apps and subscriptions", d: "Saily", to: "/case-study/saily" },
];
const MARKETS: [string, string][] = [
  ["Norway", "/norge"],
  ["All Nordics", "/nordic-livestream-advertising"],
];

const SolutionsMenu: React.FC = () => (
  <NavDropdown label="Solutions" id="nav-solutions" panelClass="nav__dd-panel--sol">
    {(close, armed) => (
      <>
        <div className="nav__dd-groups nav__dd-groups--two">
          <div className="nav__dd-feats nav__dd-feats--one">
            <span className="nav__dd-k">By role</span>
            {SOLUTIONS.map((x) => (
              <Link key={x.to} to={x.to} onClick={close}>
                <b>{x.t}</b>
                <span>{x.d}</span>
              </Link>
            ))}
          </div>
          <div className="nav__dd-feats nav__dd-feats--one">
            <span className="nav__dd-k">By industry</span>
            {INDUSTRIES.map((x) => (
              <Link key={x.t} to={x.to} onClick={close}>
                <b>{x.t}</b>
                <span>{x.d}</span>
              </Link>
            ))}
            <span className="nav__dd-k nav__dd-k--gap">By market</span>
            <div className="nav__dd-markets">
              {MARKETS.map(([t, to]) => (
                <Link key={to} to={to} onClick={close}>{t}</Link>
              ))}
            </div>
          </div>
        </div>
        <Link to="/case-study/samsung" className="nav__dd-story" onClick={close}>
          <img src={armed ? "/lovable-uploads/home-case-samsung.webp" : undefined} alt="" decoding="async" />
          <span className="nav__dd-k">Samsung, Norway 2025</span>
          <b>800,185 completed views across 71 streamer slots</b>
          <span className="nav__dd-tour">Read the story <Arrow /></span>
        </Link>
      </>
    )}
  </NavDropdown>
);

/* "Resources": the free tools and reading that otherwise only live in the footer. */
const RESOURCES: NavItem[] = [
  { t: "Blog", d: "Guides and market numbers for livestream ads", to: "/blog" },
  { t: "Creative library", d: "Every overlay we have made, played back", to: "/creative-library" },
  { t: "Sponsor checker", d: "Free: see which brands a streamer works with", to: "/twitch-sponsorship-checker" },
  ...(COMPARE_VISIBLE ? [{ t: "Compare", d: "Beta Ads next to other livestream networks", to: "/compare" }] : []),
  { t: "Press", d: "Coverage, logos and company facts", to: "/press" },
];
const ROUNDUPS: [string, string][] = [
  ["Norway", "/blog/norske-twitch-streamere-2026"],
  ["Sweden", "/blog/svenska-twitch-streamare-2026"],
  ["Denmark", "/blog/danske-twitch-streamere-2026"],
  ["Finland", "/blog/suomalaiset-twitch-striimaajat-2026"],
];

const ResourcesMenu: React.FC = () => (
  <NavDropdown label="Resources" id="nav-resources" panelClass="nav__dd-panel--res">
    {(close) => (
      <>
        <div className="nav__dd-feats">
          {RESOURCES.map((x) => (
            <Link key={x.to} to={x.to} onClick={close}>
              <b>{x.t}</b>
              <span>{x.d}</span>
            </Link>
          ))}
        </div>
        <div className="nav__dd-side">
          <span className="nav__dd-k">Top streamers by country</span>
          {ROUNDUPS.map(([t, to]) => (
            <Link key={to} to={to} className="nav__dd-ch" onClick={close}>
              <span className="nav__dd-cht">{t}</span>
              <span className="nav__dd-cha" aria-hidden="true">&rarr;</span>
            </Link>
          ))}
        </div>
      </>
    )}
  </NavDropdown>
);

/* "Login": brands and agencies land on /login (request access, or go on to the
   dashboard); streamers go straight to their LIVAD account. Plus the sign-up
   page for streamers who are not on it yet. */
const LOGINS: { t: string; d: string; href: string }[] = [
  { t: "Brand or agency", d: "Your campaign dashboard, or request access", href: "/login" },
  { t: "Streamer", d: "Your streamer account", href: "https://beta.streamer.livad.stream/login" },
];

const LoginMenu: React.FC = () => (
  <NavDropdown label="Login" id="nav-login" panelClass="nav__dd-panel--list nav__dd-panel--right">
    {(close) => (
      <div className="nav__dd-feats nav__dd-feats--one">
        {LOGINS.map((x) => x.href.startsWith("/") ? (
          <Link key={x.href} to={x.href} data-cta="login" onClick={close}>
            <b>{x.t}</b>
            <span>{x.d}</span>
          </Link>
        ) : (
          <a key={x.href} href={x.href} target="_blank" rel="noopener noreferrer" data-cta="login" onClick={close}>
            <b>{x.t}</b>
            <span>{x.d}</span>
          </a>
        ))}
        <Link to="/streamers" className="nav__dd-foot" onClick={close}>
          New streamer? Join Beta Ads <Arrow />
        </Link>
      </div>
    )}
  </NavDropdown>
);

const PlatformMenu: React.FC = () => (
  <NavDropdown label="Platform" id="nav-platform">
    {(close) => (
      <>
        <div className="nav__dd-groups">
          {PLATFORM_GROUPS.map((g) => (
            <div key={g.h} className="nav__dd-feats nav__dd-feats--one">
              <span className="nav__dd-k">{g.h}</span>
              {g.items.map((f) => (
                <Link key={f.t} to={f.to} onClick={close}>
                  <b>{f.t}</b>
                  <span>{f.d}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="nav__dd-side">
          <span className="nav__dd-k">Runs on</span>
          {PLATFORM_CHANNELS.map(({ t, to, Mark, isNew }) => {
            const inner = (
              <>
                <span className="nav__dd-chi"><Mark /></span>
                <span className="nav__dd-cht">{t}</span>
                {isNew && <span className="nav__new">New</span>}
                {to && <span className="nav__dd-cha" aria-hidden="true">&rarr;</span>}
              </>
            );
            return to ? (
              <Link key={t} to={to} className="nav__dd-ch" onClick={close}>{inner}</Link>
            ) : (
              <span key={t} className="nav__dd-ch">{inner}</span>
            );
          })}
          <HomeAnchor id="tour" onClick={close}>
            <span className="nav__dd-tour">Take the tour <Arrow /></span>
          </HomeAnchor>
        </div>
      </>
    )}
  </NavDropdown>
);

const MENU_MORE: [string, string][] = [
  ["About", "/about"],
  ["Contact", "/contact"],
];

export const FinalNav: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  // Close the mobile menu on navigation and on Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    // The open menu fills the screen; stop the page behind it from scrolling.
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prev;
    };
  }, [open]);
  const close = () => setOpen(false);
  // The logo always lands on the top of the home page. ScrollToTop (App.tsx)
  // scrolls when the URL changes, together with the new page, so the only case
  // left is a click on "/" while already there: nothing changes, so scroll here.
  // Scrolling on other pages too would jump the old page before the home page
  // shows. "instant" overrides the smooth scroll set on <html>.
  const toTop = () => {
    close();
    if (window.location.pathname !== "/" || window.location.hash) return;
    const up = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    up();
    requestAnimationFrame(up); // again after the menu has closed and unlocked the page
  };
  const { forcedTheme } = useTheme();
  const cls = ["nav", open && "nav--open", forcedTheme && "nav--forced"].filter(Boolean).join(" ");
  return (
    <header className={cls}>
      <div className="nav__in">
        <Link to="/" className="nav__logo" aria-label="Beta Ads home" onClick={toTop}>
          <img className="for-light" src={LOGO_LIGHT} alt="Beta Ads" width={95} height={23} {...{ fetchpriority: "high" }} />
          <img className="for-dark" src={LOGO_DARK} alt="Beta Ads" width={95} height={23} {...{ fetchpriority: "high" }} />
          <SantaHat />
        </Link>
        <nav className="nav__links" aria-label="Main">
          <PlatformMenu />
          <SolutionsMenu />
          <ResourcesMenu />
          <Link to="/case-studies">Customers</Link>
          <Link to="/pricing">Pricing</Link>
        </nav>
        <div className="nav__side">
          <LoginMenu />
        </div>
        <ThemeSwitch />
        <BookDemo className="btn btn--sm" />
        <button
          className="nav__burger"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
      <nav id="nav-menu" className="nav__menu" aria-label="Menu" hidden={!open}>
        <details className="nav__menu-dd">
          <summary>Platform</summary>
          <div>
            {PLATFORM_GROUPS.flatMap((g) => [
              <span key={g.h} className="nav__menu-k">{g.h}</span>,
              ...g.items.map((f) => (
                <Link key={f.t} to={f.to} onClick={close}>
                  {f.t}
                </Link>
              )),
            ])}
          </div>
        </details>
        <details className="nav__menu-dd">
          <summary>Solutions</summary>
          <div>
            {[...SOLUTIONS, ...INDUSTRIES].map((x) => (
              <Link key={x.t} to={x.to} onClick={close}>
                {x.t}
              </Link>
            ))}
            {MARKETS.map(([t, to]) => (
              <Link key={to} to={to} onClick={close}>{t}</Link>
            ))}
          </div>
        </details>
        <details className="nav__menu-dd">
          <summary>Resources</summary>
          <div>
            {RESOURCES.map((x) => (
              <Link key={x.to} to={x.to} onClick={close}>
                {x.t}
              </Link>
            ))}
            <span className="nav__menu-k">Top streamers</span>
            {ROUNDUPS.map(([t, to]) => (
              <Link key={to} to={to} onClick={close}>{t}</Link>
            ))}
          </div>
        </details>
        <Link to="/case-studies">Customers</Link>
        <Link to="/pricing">Pricing</Link>
        <Link to="/streamers">For streamers</Link>
        <div className="nav__menu-login">
          {LOGINS.map((x) => x.href.startsWith("/") ? (
            <Link key={x.href} to={x.href} data-cta="login">Login: {x.t.toLowerCase()}</Link>
          ) : (
            <a key={x.href} href={x.href} target="_blank" rel="noopener noreferrer" data-cta="login">
              Login: {x.t.toLowerCase()}
            </a>
          ))}
        </div>
        <div className="nav__menu-actions">
          <BookDemo className="btn" />
          <ThemeSwitch />
        </div>
        <div className="nav__menu-more">
          {MENU_MORE.map(([label, to]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
};

/* Five groups in one row beside the brand. Every platform and market page is in
   Platforms or Nordics, so there is no second line of the same links. On phones
   the groups fold shut so the footer is not a 40-link wall; the prerendered HTML
   has them open. */
const FOOT_COLS: { h: string; links: [string, string][] }[] = [
  { h: "Product", links: [["Campaign builder", "/campaign-builder"], ["Virtual product placement", "/virtual-product-placement"], ["Livestream + clipping", "/livestream-clipping"], ["Streamer Explorer", "/streamer-explorer"], ["Sponsor checker", "/twitch-sponsorship-checker"], ["Pricing", "/pricing"], ["Setup verification", "/campaign-compliance"], ["Brand safety", "/brand-safety"], ["Chat tracking", "/livestream-chat-engagement"], ["Reporting", "/reporting"], ["Programmatic", "/programmatic"]] },
  { h: "Platforms", links: [["Twitch", "/twitch-advertising"], ["YouTube", "/youtube-advertising"], ["Kick", "/kick-advertising"], ["TikTok LIVE", "/tiktok-live-advertising"], ["Kick pricing", "/kick-advertising-cost"], ["Nordics", "/nordic-livestream-advertising"]] },
  { h: "Customers", links: [["Case studies", "/case-studies"], ["Recap films", "/films"], ["Creative library", "/creative-library"], ["Samsung", "/case-study/samsung"], ["Kristiania", "/case-study/kristiania"], ["Shure", "/case-study/shure"], ["Komplett", "/case-study/komplett"], ["Glorious", "/case-study/glorious"]] },
  { h: "Nordics", links: [["Norge", "/norge"], ["Twitch agency Norway", "/twitch-agency-norway"], ["Twitch-byrå Norge", "/twitch-byra-norge"], ["Twitch-annonsering pris", "/twitch-annonsering-pris"], ["Kick Norge", "/kick-annonsering"], ["Kick Sverige", "/kick-annonsering-sverige"], ["Kick Danmark", "/kick-annoncering"], ["Kick Suomi", "/kick-mainonta"]] },
  { h: "Company", links: [["About", "/about"], ["Press", "/press"], ["Blog", "/blog"], ["Working with us", "/working-with-us"], ["Managed campaigns", "/managed-campaigns"], ["Self-serve for agencies", "/self-serve"], ["For marketing executives", "/for-marketing-executives"], ...(COMPARE_VISIBLE ? [["Compare", "/compare"] as [string, string]] : []), ["Contact", "/contact"], ["For streamers", "/streamers"], ["Kick streamers", "/kick-streamer-advertising"]] },
];



/* Social links: same profiles as the Organization sameAs in index.html. */
const SOCIALS: [string, string, string][] = [
  ["LinkedIn", "https://www.linkedin.com/company/beta-ads-nordics", "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"],
  ["Instagram", "https://www.instagram.com/betaadsofficial", "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.12a5.86 5.86 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.86 5.86 0 0 0 2.12-1.38 5.86 5.86 0 0 0 1.38-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.86 5.86 0 0 0-1.38-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"],
  ["X", "https://x.com/betanordic", "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41z"],
  ["Discord", "https://discord.gg/tSmM6XMEkn", "M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.29 1.23-1.99a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.78 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42z"],
];
const MAIL_PATH = "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.2V17h16V7.2l-8 5.3-8-5.3zM5.4 7l6.6 4.4L18.6 7H5.4z";

export const FinalFooter: React.FC = () => {
  const ref = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (!window.matchMedia("(max-width: 760px)").matches) return;
    ref.current?.querySelectorAll("details").forEach((d) => d.removeAttribute("open"));
  }, []);
  return (
    <footer className="foot" ref={ref}>
      <div className="foot__top">
        <div className="foot__brand">
          <img className="for-light" src={LOGO_LIGHT} alt="Beta Ads" width={86} height={21} loading="lazy" />
          <img className="for-dark" src={LOGO_DARK} alt="Beta Ads" width={86} height={21} loading="lazy" />
          <p>The platform for brand formats inside live streams on Twitch, YouTube and Kick.</p>
          <div className="foot__cta">
            <BookDemo className="foot__btn" />
          </div>
          <a className="foot__mail" href="mailto:sales@beta-ads.no">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={MAIL_PATH} /></svg>
            sales@beta-ads.no
          </a>
          <div className="foot__social">
            {SOCIALS.map(([name, href, d]) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Beta Ads on ${name}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
              </a>
            ))}
          </div>
        </div>
        <nav className="foot__cols" aria-label="Footer">
          {FOOT_COLS.map((c) => (
            <details key={c.h} open>
              <summary><h4>{c.h}</h4></summary>
              {c.links.map(([label, to]) => (
                <Link key={label} to={to}>
                  {label}
                </Link>
              ))}
            </details>
          ))}
        </nav>
      </div>
      <div className="foot__bot">
        <span>Beta Agency AS</span>
        <span>Org.nr 933 303 136</span>
        <span>Oslo, Norway</span>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
      </div>
    </footer>
  );
};
