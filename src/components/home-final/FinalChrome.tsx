import React, { useEffect, useState } from "react";
import { COMPARE_VISIBLE } from "@/data/competitors";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import { BOOKING_SHORT_LINK } from "@/components/BookingCalendar";
import "./home-final.css";
import "./final-chrome.css";
import "./home-overrides.css";
import { KickMark, TikTokMark, TwitchMark, YouTubeMark } from "./marks";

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
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theming");
      window.setTimeout(() => root.classList.remove("theming"), 260);
    }
    setTheme(next === systemTheme ? "system" : next);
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
    { t: "Streamer Explorer", d: "39,000+ streamers to search and shortlist", to: "/streamer-explorer" },
    { t: "Sponsor checker", d: "Free: every brand a Twitch streamer works with", to: "/twitch-sponsorship-checker" },
  ] },
  { h: "Run", items: [
    { t: "Campaign builder", d: "Overlay, chat command and poll in one flow", to: "/campaign-builder" },
    { t: "Virtual product placement", d: "New: your product inside the game scene", to: "/virtual-product-placement" },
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
  const { forcedTheme } = useTheme();
  const cls = ["nav", open && "nav--open", forcedTheme && "nav--forced"].filter(Boolean).join(" ");
  return (
    <header className={cls}>
      <div className="nav__in">
        <Link to="/" className="nav__logo" aria-label="Beta Ads home">
          <img className="for-light" src={LOGO_LIGHT} alt="Beta Ads" width={95} height={23} />
          <img className="for-dark" src={LOGO_DARK} alt="Beta Ads" width={95} height={23} />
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

/* Four short groups people look for, then every platform and market page on
   one compact line (they matter for search, not for scanning). On phones the
   groups fold shut so the footer is not a 40-link wall; the prerendered HTML
   has them open. */
const FOOT_COLS: { h: string; links: [string, string][] }[] = [
  { h: "Product", links: [["Campaign builder", "/campaign-builder"], ["Virtual product placement", "/virtual-product-placement"], ["Streamer Explorer", "/streamer-explorer"], ["Sponsor checker", "/twitch-sponsorship-checker"], ["Pricing", "/pricing"], ["Setup verification", "/campaign-compliance"], ["Brand safety", "/brand-safety"], ["Chat tracking", "/livestream-chat-engagement"], ["Reporting", "/reporting"], ["Programmatic", "/programmatic"]] },
  { h: "Platforms", links: [["Twitch", "/twitch-advertising"], ["YouTube", "/youtube-advertising"], ["Kick", "/kick-advertising"], ["TikTok LIVE", "/tiktok-live-advertising"], ["Kick pricing", "/kick-advertising-cost"], ["Nordics", "/nordic-livestream-advertising"]] },
  { h: "Customers", links: [["Case studies", "/case-studies"], ["Recap films", "/films"], ["Creative library", "/creative-library"], ["Samsung", "/case-study/samsung"], ["Kristiania", "/case-study/kristiania"], ["Shure", "/case-study/shure"], ["Komplett", "/case-study/komplett"], ["Glorious", "/case-study/glorious"]] },
  { h: "Nordics", links: [["Norge", "/norge"], ["Twitch agency Norway", "/twitch-agency-norway"], ["Twitch-byrå Norge", "/twitch-byra-norge"], ["Twitch-annonsering pris", "/twitch-annonsering-pris"], ["Kick Norge", "/kick-annonsering"], ["Kick Sverige", "/kick-annonsering-sverige"], ["Kick Danmark", "/kick-annoncering"], ["Kick Suomi", "/kick-mainonta"]] },
  { h: "Company", links: [["About", "/about"], ["Press", "/press"], ["Blog", "/blog"], ["Working with us", "/working-with-us"], ["Managed campaigns", "/managed-campaigns"], ["Self-serve for agencies", "/self-serve"], ["For marketing executives", "/for-marketing-executives"], ...(COMPARE_VISIBLE ? [["Compare", "/compare"] as [string, string]] : []), ["Contact", "/contact"], ["For streamers", "/streamers"], ["Kick streamers", "/kick-streamer-advertising"]] },
];

const FOOT_MARKETS: [string, string][] = [["Twitch", "/twitch-advertising"], ["YouTube", "/youtube-advertising"], ["Kick", "/kick-advertising"], ["TikTok LIVE", "/tiktok-live-advertising"], ["Kick pricing", "/kick-advertising-cost"], ["Nordics", "/nordic-livestream-advertising"], ["Norge", "/norge"], ["Twitch agency Norway", "/twitch-agency-norway"], ["Twitch-byrå Norge", "/twitch-byra-norge"], ["Twitch-annonsering pris", "/twitch-annonsering-pris"], ["Kick Norge", "/kick-annonsering"], ["Kick Sverige", "/kick-annonsering-sverige"], ["Kick Danmark", "/kick-annoncering"], ["Kick Suomi", "/kick-mainonta"]];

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
            <a href="mailto:sales@beta-ads.no">sales@beta-ads.no</a>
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
      <nav className="foot__markets" aria-label="Platforms and markets">
        <span>Platforms and markets</span>
        {FOOT_MARKETS.map(([label, to]) => (
          <Link key={label} to={to}>{label}</Link>
        ))}
      </nav>
      <div className="foot__bot">
        <span>Beta Agency AS</span>
        <span>Org.nr 933 303 136</span>
        <span>Oslo, Norway</span>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <span className="foot__mark">BETAADS&trade;</span>
      </div>
    </footer>
  );
};
