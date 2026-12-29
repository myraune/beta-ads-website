/**
 * scripts/prerender.mjs
 *
 * Static pre-renderer for beta-ads-redesign.
 *
 * After `vite build` produces dist/, this script:
 *   1. Starts `vite preview` to serve the built SPA on a local port.
 *   2. Uses Puppeteer to visit every route, waits for React to render, and
 *      captures the full HTML (including all meta tags injected by
 *      react-helmet-async and all JSON-LD structured data from page components).
 *   3. Writes each route's HTML to dist/{route}/index.html so Vercel serves
 *      real content for every URL — not just the blank SPA shell.
 *
 * Routes covered:
 *   - All static pages defined in STATIC_ROUTES
 *   - All blog posts parsed from src/data/blogPosts.ts
 *
 * Animation handling:
 *   A CSS class `.prerendering` is injected before capture to force all
 *   IntersectionObserver-gated and framer-motion elements visible, so the
 *   full page content ends up in the static HTML.
 */

// puppeteer (full, with bundled Chromium) is used locally; on Vercel/CI the
// bundled Chromium can't launch, so we swap to puppeteer-core + the
// @sparticuz/chromium binary that IS built for that environment. Both are
// imported dynamically inside main() so neither path pays for the other.
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { build as esbuild } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT   = path.resolve(__dirname, "..");
const DIST   = path.join(ROOT, "dist");
// Deliberately NOT vite's default 4173. Every Vite project on this machine
// shares that port, and `vite preview` without --strictPort silently falls
// through to the next free port when it is taken - while this script keeps
// pointing at 4173. That is how a run once captured a different project's
// pages into dist/. Distinctive port + --strictPort below makes a collision
// fail loudly instead of producing plausible, wrong output.
const PORT   = 4179;
const BASE   = `http://localhost:${PORT}`;
const SITE   = "https://beta-ads.no";

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
const STATIC_ROUTES = [
  "/",
  "/norge",
  "/twitch-advertising",
  "/twitch-advertising-cost",
  "/twitch-annonsering-pris",
  "/youtube-advertising",
  "/tiktok-live-advertising",
  "/kick-advertising",
  "/kick-annonsering",
  "/kick-annonsering-sverige",
  "/kick-annoncering",
  "/kick-mainonta",
  "/kick-streamer-advertising",
  "/kick-streamer-annonsering",
  "/kick-streamer-annonsering-sverige",
  "/kick-streamer-annoncering",
  "/kick-streamer-mainonta",
  "/kick-advertising-cost",
  "/nordic-livestream-advertising",
  "/twitch-byra-norge",
  "/gaming-influencer-byra-norge",
  "/sponse-streamer-pris",
  "/twitch-advertising-companies-nordics",
  "/ordbok",
  "/glossary",
  "/beste-twitch-byra-norge",
  "/twitch-agency-norway",
  "/livestream-chat-engagement",
  "/campaign-compliance",
  "/brand-safety",
  "/pricing",
  "/creative-library",
  "/livestream-clipping",
  "/campaign-builder",
  "/virtual-product-placement",
  "/streamer-explorer",
  "/twitch-sponsorship-checker",
  "/reporting",
  "/programmatic",
  "/for-marketing-executives",
  "/streamers",
  "/about",
  "/blog",
  "/blog/norge",
  "/blog/sverige",
  "/blog/suomi",
  "/blog/danmark",
  "/contact",
  "/demo",
  "/press",
  "/working-with-us",
  "/managed-campaigns",
  "/self-serve",
  "/login",
  "/report/sample",
  "/case-studies",
  "/case-study/samsung",
  "/case-study/samsung-fold7",
  "/case-study/glorious",
  "/case-study/gokstad",
  "/case-study/surfshark-finland",
  "/case-study/saily",
  "/case-study/shure",
  "/case-study/kristiania",
  "/case-study/komplett",
  "/case-study/nki",
  "/case-study/norstat",
  "/films",
  "/terms",
  "/privacy",
  "/blog/clip-analytics-ad-verification-nordic-streaming",
];

// Recap film watch pages (/films/<slug>): same list the pages and the sitemap read (src/data/films.ts).
async function getFilmSlugs() {
  const TMP = path.join(ROOT, "node_modules", ".cache", "prerender-films.cjs");
  await esbuild({
    entryPoints: [path.join(ROOT, "src/data/films.ts")],
    bundle: true, format: "cjs", outfile: TMP, platform: "node",
    tsconfig: path.join(ROOT, "tsconfig.json"), logLevel: "silent",
  });
  const require = createRequire(import.meta.url);
  delete require.cache[require.resolve(TMP)];
  return require(TMP).FILMS.map((f) => f.slug);
}

// Comparison pages: same list the page and the sitemap read (src/data/competitors.ts).
async function getCompareSlugs() {
  const TMP = path.join(ROOT, "node_modules", ".cache", "prerender-competitors.cjs");
  await esbuild({
    entryPoints: [path.join(ROOT, "src/data/competitors.ts")],
    bundle: true, format: "cjs", outfile: TMP, platform: "node",
    tsconfig: path.join(ROOT, "tsconfig.json"), logLevel: "silent",
  });
  const require = createRequire(import.meta.url);
  delete require.cache[require.resolve(TMP)];
  const mod = require(TMP);
  return mod.COMPARE_PUBLISHED ? mod.competitors.map((c) => c.slug) : null;
}

async function getBlogSlugs() {
  // Must agree with the sitemap, which derives from blogPostsAll and applies
  // filterPublished. Regex-scraping every slug: line out of the source files
  // instead picked up drafts and unpublished localized posts, so prerender
  // wrote 424 extra pages. Each was a byte-identical copy of the blog index
  // (BlogPost redirects an unknown slug to /blog, and the capture caught the
  // redirect), sitting at its own URL. They carried a canonical to /blog so
  // Google consolidates them, but it still has to crawl 424 duplicates first,
  // and they quadrupled both build time and deployment size.
  const TMP = path.join(ROOT, "node_modules", ".cache", "prerender-posts.cjs");
  await esbuild({
    entryPoints: [path.join(ROOT, "src/data/blogPostsAll.ts")],
    bundle: true,
    format: "cjs",
    outfile: TMP,
    platform: "node",
    tsconfig: path.join(ROOT, "tsconfig.json"),
    logLevel: "silent",
  });
  const require = createRequire(import.meta.url);
  delete require.cache[require.resolve(TMP)];
  const { blogPostsAll } = require(TMP);
  return [...new Set(blogPostsAll.map((p) => p.slug).filter(Boolean))];
}

// Streamer-profile handles for /streamere/:handle — each renders its own
// canonical, Person JSON-LD and og:image, so they must be prerendered too.
//
// This used to read norskeStreamere.ts alone, which is 10 of the 40 profiles.
// generate-seo-pages derives its list from streamers.ts, which composes all four
// markets, so it wrote SEO shells for the Swedish, Danish and Finnish creators
// that prerender then never visited. Those 30 pages shipped at ~36 words with no
// h1. Read the same four files it composes from, so adding a market cannot
// silently strand another set.
const STREAMER_DATA_FILES = [
  "src/data/norskeStreamere.ts",
  "src/data/svenskaStreamare.ts",
  "src/data/danskeStreamere.ts",
  "src/data/suomalaisetStriimaajat.ts",
];

function getStreamerHandles() {
  const handles = [];
  for (const rel of STREAMER_DATA_FILES) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) {
      console.warn(`  ⚠️  streamer data file missing, profiles will not prerender: ${rel}`);
      continue;
    }
    const src = fs.readFileSync(file, "utf-8");
    for (const m of src.matchAll(/^\s+handle:\s*["']([^"']+)["']/gm)) handles.push(m[1]);
  }
  return [...new Set(handles)];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function startPreviewServer() {
  // Use `process.execPath` so this works on any machine (previously hardcoded
  // to a local NVM path which broke on Vercel's build environment — the main
  // reason the prerender step was excluded from vercel.json's buildCommand).
  const child = spawn(process.execPath, ["node_modules/.bin/vite", "preview", "--port", String(PORT), "--strictPort", "--host"], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    detached: false,
  });

  return new Promise((resolve, reject) => {
    let stdout = "";
    child.stdout.on("data", (d) => {
      stdout += d.toString();
      if (stdout.includes(String(PORT))) {
        resolve(child);
      }
    });
    child.stderr.on("data", (d) => {
      const msg = d.toString();
      if (msg.includes(String(PORT))) resolve(child);
    });
    child.on("error", reject);
    // Give it 8s at most to start
    setTimeout(() => resolve(child), 8000);
  });
}

/**
 * Remove hardcoded (non-data-rh) head tags that would duplicate the per-page
 * tags injected by react-helmet-async (which carry data-rh="true").
 *
 * Without this, social crawlers (Facebook / LinkedIn) read the FIRST occurrence
 * of og:title etc., which would be the generic homepage value baked into
 * index.html instead of the page-specific value from the React component.
 */
function deduplicateHeadTags(html) {
  // Properties that react-helmet-async owns per-page
  const rhProperties = [
    // canonical
    /(<link\s[^>]*rel="canonical"[^>]*>)(?=[^]*<link\s[^>]*rel="canonical"[^>]*data-rh="true")/gi,
    // og: meta property tags
    /(<meta\s[^>]*property="og:title"[^>]*>)(?=[^]*<meta\s[^>]*property="og:title"[^>]*data-rh="true")/gi,
    /(<meta\s[^>]*property="og:description"[^>]*>)(?=[^]*<meta\s[^>]*property="og:description"[^>]*data-rh="true")/gi,
    /(<meta\s[^>]*property="og:url"[^>]*>)(?=[^]*<meta\s[^>]*property="og:url"[^>]*data-rh="true")/gi,
    /(<meta\s[^>]*property="og:image"[^>]*>)(?=[^]*<meta\s[^>]*property="og:image"[^>]*data-rh="true")/gi,
    /(<meta\s[^>]*property="og:type"[^>]*>)(?=[^]*<meta\s[^>]*property="og:type"[^>]*data-rh="true")/gi,
    // og:locale — static shell defaults to en_US; per-page override (e.g. no_NO for /norge)
    // removes the static tag so only the react-helmet-async value is served.
    /(<meta\s[^>]*property="og:locale"[^>]*>)(?=[^]*<meta\s[^>]*property="og:locale"[^>]*data-rh="true")/gi,
    // twitter: meta name tags
    /(<meta\s[^>]*name="twitter:title"[^>]*>)(?=[^]*<meta\s[^>]*name="twitter:title"[^>]*data-rh="true")/gi,
    /(<meta\s[^>]*name="twitter:description"[^>]*>)(?=[^]*<meta\s[^>]*name="twitter:description"[^>]*data-rh="true")/gi,
    /(<meta\s[^>]*name="twitter:image"[^>]*>)(?=[^]*<meta\s[^>]*name="twitter:image"[^>]*data-rh="true")/gi,
    // page title: react-helmet-async sets <title>, remove duplicates if any
  ];

  let result = html;
  for (const re of rhProperties) {
    result = result.replace(re, "<!-- [prerender: removed duplicate static tag] -->");
  }
  return result;
}

function saveHtml(route, html) {
  // Replace any leftover localhost references with the production URL
  let clean = html.replace(new RegExp(`http://localhost:${PORT}`, "g"), SITE);
  // Remove static head tags that are duplicated by react-helmet-async
  clean = deduplicateHeadTags(clean);
  // Strip the capture-time prerendering marker. It is only meant to force
  // scroll-gated content visible while Puppeteer captures; leaving it on the
  // served <html> keeps its opacity/transform overrides permanently active for
  // real visitors, which silently disables every scroll reveal on the site.
  clean = clean.replace(/(<html[^>]*\bclass=")([^"]*)"/i, (m, head, cls) => {
    // The theme class is set per visitor before paint (index.html), never baked in.
    const kept = cls.split(/\s+/).filter((c) => c && !["prerendering", "light", "dark"].includes(c)).join(" ");
    return `${head}${kept}"`;
  });
  clean = clean.replace(/(<html[^>]*?)\sstyle="color-scheme:\s*(light|dark);?"/i, "$1");
  // main.tsx marks a page that mounted over prerendered markup; a capture can see that.
  clean = clean.replace(/(<html[^>]*?)\sdata-pre="1"/i, "$1");

  // Drop modulepreload hints for chunks we deliberately defer.
  //
  // Vite's runtime injects <link rel="modulepreload"> into <head> the moment a
  // dynamic import fires. The capture browser sits on the page long enough for
  // idle-time work to run, so the footer's three.js wave loaded and its preload
  // link got baked into every saved page. Real visitors then fetched 477 kB of
  // three.js at ~186ms no matter what gating the component did, because the
  // hint is in the HTML before React exists.
  //
  // Only chunks that are gated on purpose belong here. Preload hints for what a
  // page genuinely needs up front are worth keeping.
  const DEFERRED_CHUNKS = /\/assets\/(three\.module|wave-animation|animated-shader-background)[^"']*/;
  // A page that declares its LCP image (data-lcp, the homepage hero poster)
  // starts the app bundle only once that image has loaded (src/entry.ts). A
  // preload hint for the bundle would put it back on the connection first.
  const gated = /<link\b[^>]*rel="preload"[^>]*\bdata-lcp\b/i.test(clean);
  const APP_BUNDLE = /\/assets\/main-[^"']*\.js/;
  clean = clean.replace(
    /<link\b[^>]*rel="modulepreload"[^>]*>/gi,
    (tag) => (DEFERRED_CHUNKS.test(tag) || (gated && APP_BUNDLE.test(tag)) ? "" : tag),
  );

  if (route === "/") {
    fs.writeFileSync(path.join(DIST, "index.html"), clean, "utf-8");
  } else {
    const dir = path.join(DIST, route.replace(/^\//, ""));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), clean, "utf-8");
  }
}


// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  if (!fs.existsSync(DIST)) {
    console.error("ERROR: dist/ not found — run `vite build` first.");
    process.exit(1);
  }

  const blogSlugs = await getBlogSlugs();
  const streamerHandles = getStreamerHandles();
  const compareSlugs = await getCompareSlugs();
  const filmSlugs = await getFilmSlugs();
  const allRoutes = [
    ...STATIC_ROUTES,
    ...filmSlugs.map((s) => `/films/${s}`),
    ...(compareSlugs ? ["/compare", ...compareSlugs.map((s) => `/compare/${s}`)] : []),
    ...blogSlugs.map((s) => `/blog/${s}`),
    ...streamerHandles.map((h) => `/streamere/${h}`),
  ];

  console.log(`\n🚀 Starting pre-render of ${allRoutes.length} routes…\n`);

  // Start vite preview
  console.log("  Starting vite preview server…");
  const previewProcess = await startPreviewServer();
  console.log(`  Preview server ready at ${BASE}\n`);

  // On Vercel/CI use puppeteer-core + @sparticuz/chromium (the only Chromium
  // that launches in that build container). Locally use full puppeteer.
  const onVercel = !!process.env.VERCEL || !!process.env.CI;
  let browser;
  if (onVercel) {
    const chromium = (await import("@sparticuz/chromium")).default;
    const puppeteerCore = (await import("puppeteer-core")).default;
    // Text prerender needs no GPU/WebGL; disabling graphics avoids GL-lib
    // issues in the build container. (No-op on versions without this setter.)
    try { chromium.setGraphicsMode = false; } catch { /* older API */ }
    browser = await puppeteerCore.launch({
      args: [...chromium.args, "--disable-dev-shm-usage"],
      executablePath: await chromium.executablePath(),
      headless: true,
    });
    console.log("  Launched Chromium via @sparticuz/chromium (Vercel/CI)");
  } else {
    const puppeteer = (await import("puppeteer")).default;
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--no-first-run",
      ],
    });
  }

  let page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // vite preview has no /api, so the creative library would be captured as
  // "being filled right now". Fetch what any visitor gets from the live API
  // (the free previews, plus only industry and type of the locked ones) and
  // answer the page's fetch with it, so the saved HTML lists real creatives.
  const creativesBody = await fetch(`${SITE}/api/creatives`).then((r) => (r.ok ? r.text() : null)).catch(() => null);
  if (!creativesBody) console.warn("  /api/creatives unreachable: the creative library is prerendered empty.");
  const serveCreatives = (p) => p.evaluateOnNewDocument((body) => {
    if (!body) return;
    const real = window.fetch.bind(window);
    window.fetch = (input, init) =>
      String(input).startsWith("/api/creatives") && !(init && init.method && init.method !== "GET")
        ? Promise.resolve(new Response(body, { headers: { "content-type": "application/json" } }))
        : real(input, init);
  }, creativesBody);
  await serveCreatives(page);

  // Lets page code tell the capture apart from a visit. The homepage holds
  // below-the-fold media back until it nears the viewport
  // (src/components/home-final/lazyMedia.tsx); it must not switch any on here,
  // or the URLs land in the static HTML and are fetched eagerly again.
  // navigator.webdriver is no use for this: Lighthouse and PageSpeed run
  // headless Chrome too, where it is also true.
  const markCapture = (p) => p.evaluateOnNewDocument(() => { window.__BA_PRERENDER__ = true; });
  await markCapture(page);

  // Intercept canvas.getContext so Three.js sees no WebGL in headless mode,
  // and returns null (graceful) instead of throwing an uncaught error.
  await page.evaluateOnNewDocument(() => {
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
        return null;
      }
      return origGetContext.call(this, type, ...args);
    };
  });

  // Log JS errors and failed requests so we can diagnose mount failures
  page.on("pageerror", (err) => {
    // Filter out the expected Three.js WebGL error (now patched above)
    if (!err.message.includes("WebGL")) {
      process.stderr.write(`    [page error] ${err.message}\n`);
    }
  });
  page.on("requestfailed", (req) => {
    // Only log local requests (chunk 404s etc.) — ignore external CDN noise
    if (req.url().startsWith(BASE)) {
      process.stderr.write(`    [404] ${req.url()} — ${req.failure()?.errorText}\n`);
    }
  });
  // Suppress routine console output but surface errors
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("WebGL")) {
      process.stderr.write(`    [console error] ${msg.text()}\n`);
    }
  });

  let ok = 0;
  let fail = 0;
  const failedRoutes = [];

  let queue = allRoutes;
  for (let pass = 0; pass < 2 && queue.length; pass++) {
    if (pass > 0) {
      console.log(`\n  Retrying ${queue.length} route(s) on a fresh page…`);
      try { await page.close(); } catch (_) {}
      page = await browser.newPage();
      await page.setViewport({ width: 1440, height: 900 });
      await serveCreatives(page);
      await markCapture(page);
      // The replacement page needs the same error surfacing as the original,
      // otherwise a retry that fails again does so silently.
      page.on("console", (msg) => {
        if (msg.type() === "error" && !msg.text().includes("WebGL")) {
          process.stderr.write(`    [console error] ${msg.text()}\n`);
        }
      });
    }
    const failedThisPass = [];
    for (const route of queue) {
    try {
      // "networkidle0" waits until there are no open network connections for
      // 500ms. This covers both the main bundle AND any lazy-loaded route chunks
      // that React.lazy() fetches after the initial load event fires.
      // networkidle2 (not networkidle0): the homepage keeps a couple of
      // connections open (a 2.4 MB hero image, the Vercel insights 404s) that
      // never fully idle on the slower @sparticuz Chromium, which timed the
      // homepage out under networkidle0. networkidle2 settles once React has
      // rendered; the waitForFunction + flush below still guarantee content.
      await page.goto(`${BASE}${route}`, {
        waitUntil: "networkidle2",
        timeout: 90_000,
      });

      // Wait for React to actually mount content into #root.
      // With networkidle0, the lazy chunk should already be loaded, so this
      // should resolve almost immediately. We still wait up to 15s as a safety net.
      await page.waitForFunction(
        () => {
          const root = document.getElementById("root");
          return root !== null && root.childElementCount > 0;
        },
        { timeout: 30_000 }
      );

      // Blog posts load their locale's bodies from a separate chunk, so #root
      // having children is not proof the article is there. Wait until the
      // loading marker is gone before capturing, or the static HTML would ship
      // an empty article to crawlers.
      if (route.startsWith("/blog/")) {
        await page.waitForFunction(
          () => !document.querySelector("[data-post-loading]"),
          { timeout: 30_000 }
        );
      }

      // Force all animated / scroll-gated elements visible so their content
      // appears in the static HTML (Google reads text even if opacity:0, but
      // this ensures nothing is display:none or visibility:hidden)
      await page.evaluate(() => {
        // Add a prerendering marker class
        document.documentElement.classList.add("prerendering");

        // Directly override any framer-motion / useScrollAnimation hidden state
        const style = document.createElement("style");
        style.textContent = `
          html.prerendering *[style*="opacity: 0"],
          html.prerendering *[style*="opacity:0"] {
            opacity: 1 !important;
          }
          html.prerendering *[style*="visibility: hidden"] {
            visibility: visible !important;
          }
          html.prerendering *[style*="display: none"] {
            display: block !important;
          }
        `;
        document.head.appendChild(style);
      });

      // Give React an extra tick to flush any deferred state / lazy children
      await new Promise((r) => setTimeout(r, 800));

      const html = await page.content();
      saveHtml(route, html);
      console.log(`  ✓  ${route}`);
      ok++;
    } catch (err) {
      // Collect rather than give up. Almost every failure here is transient:
      // a navigation that timed out because the machine was loaded, or a
      // browser that ran out of memory. A route that fails once ships as a
      // thin SPA shell, which is the exact defect this script exists to
      // prevent, so it is worth one more attempt.
      failedThisPass.push({ route, message: err.message });
    }
    }
    queue = failedThisPass.map((f) => f.route);
    failedRoutes.length = 0;
    failedRoutes.push(...failedThisPass);
  }
  fail = failedRoutes.length;
  for (const { route, message } of failedRoutes) console.error(`  ✗  ${route}  → ${message}`);

  await browser.close();

  // Kill the preview server
  try {
    previewProcess.kill("SIGTERM");
  } catch (_) {}

  console.log(`\n✅ Pre-render complete — ${ok} succeeded, ${fail} failed.\n`);

  if (fail > 0) {
    // Don't abort the build for individual page failures
    console.warn(`⚠️  ${fail} page(s) failed to pre-render and will fall back to the SPA shell.`);
  }
}

main().catch((err) => {
  // FAIL-OPEN: never break the Vercel build. If Chromium can't launch in the
  // build container, the meta-only shells from generate-seo-pages.mjs stay in
  // place and the site still deploys — worst case is "no content upgrade", not
  // a broken deploy. After deploying, verify prod actually got prerendered by
  // checking a page's crawlable text length (should be thousands, not ~230).
  console.error("⚠️  Pre-render failed (non-fatal, keeping SEO shells):", err?.message || err);
  process.exit(0);
});
