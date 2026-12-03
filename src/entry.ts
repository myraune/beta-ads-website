/**
 * Entry point. Holds the app bundle back until the page's LCP image is in, on
 * prerendered pages that declare one (the homepage hero poster, see
 * pages/Index.tsx: <link rel="preload" as="image" data-lcp>).
 *
 * Those pages are complete in the static HTML, and the hero poster paints
 * without JavaScript. Fetched at once, the ~95 KB app bundle shared a slow
 * mobile connection with the poster and doubled its load time, and Lighthouse
 * counts a script that ran before the LCP paint as part of the LCP. Hydration
 * now starts when the poster has loaded (or failed, or after 4 s), which on a
 * fast connection is a few milliseconds later than before. Every other page
 * loads the bundle immediately, as before.
 *
 * The stylesheet is imported here, not only in main.tsx, so it stays a
 * render-blocking <link> in the HTML instead of arriving with the bundle.
 */
import "./index.css";

const start = () => {
  import("./main");
};

const lcp = document.querySelector<HTMLLinkElement>('link[rel="preload"][as="image"][data-lcp]');
if (!lcp) {
  start();
} else {
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    start();
  };
  const img = new Image();
  img.onload = go;
  img.onerror = go; // e.g. no AVIF support: the typed preload was skipped
  img.src = lcp.href;
  window.setTimeout(go, 4000);
}
