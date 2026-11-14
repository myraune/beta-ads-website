/**
 * Hero zoom (after epiminds.com): the hero is pinned for one screen of
 * scrolling while the product window grows until its stream fills the whole
 * screen. The sidebar, top bar and chat fade away; the headline lifts off.
 * Then the page scrolls on as normal.
 *
 * Full motion on screens wider than 760px only. Under reduced motion, on
 * phones and in the prerender the hero stays as it is (nothing is pinned).
 * All of it is a transform on the stage, so layout never changes mid-scroll.
 */
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function startHeroZoom(root: HTMLElement, hero: HTMLElement): () => void {
  const pin = hero.querySelector<HTMLElement>(".hero__pin");
  const stage = hero.querySelector<HTMLElement>(".hp-stage");
  const win = hero.querySelector<HTMLElement>(".hp");
  const player = hero.querySelector<HTMLElement>(".hp-player");
  const copy = hero.querySelector<HTMLElement>(".hero__copy");
  const fades = [...hero.querySelectorAll<HTMLElement>(".hp-side, .hp-bar, .hp-chat")];
  if (!pin || !stage || !win || !player || !copy) return () => {};

  const wide = window.matchMedia("(min-width: 761px)");
  let on = false, raf = 0;
  // Player geometry inside the pin, measured with no transform applied.
  let g = { cx: 0, cy: 0, w: 1, h: 1, ox: 0, oy: 0 };

  const measure = () => {
    // "none", not "": the entrance .rise class would otherwise offset the rect.
    stage.style.transform = "none";
    const pr = pin.getBoundingClientRect(), sr = stage.getBoundingClientRect(), r = player.getBoundingClientRect();
    g = { cx: r.left + r.width / 2 - pr.left, cy: r.top + r.height / 2 - pr.top, w: r.width, h: r.height, ox: r.left + r.width / 2 - sr.left, oy: r.top + r.height / 2 - sr.top };
    stage.style.transformOrigin = `${g.ox}px ${g.oy}px`;
  };

  const frame = () => {
    raf = 0;
    if (!on) return;
    const vw = pin.clientWidth, vh = window.innerHeight;
    const p = clamp01(-hero.getBoundingClientRect().top / (vh * 0.7));
    const e = ease(p);
    // Fill the width with the stream, centred; the pin turns dark behind it,
    // so above and below it reads as a letterbox, not as page.
    const s = (vw / g.w) * 1.002;
    const tx = (vw / 2 - g.cx) * e, ty = (vh / 2 - g.cy) * e;
    stage.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${1 + (s - 1) * e})`;
    const f = String(1 - clamp01(p * 2.2));
    fades.forEach((el) => { el.style.opacity = f; });
    win.style.borderRadius = `${14 * (1 - e)}px`;
    const dark = clamp01((p - 0.25) / 0.6);
    pin.style.backgroundColor = `rgba(5,5,6,${dark})`;
    pin.style.setProperty("--dark", dark.toFixed(3));
    copy.style.opacity = String(1 - clamp01(p * 2.5));
    copy.style.transform = `translate3d(0,${-80 * e}px,0)`;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const enable = () => {
    on = wide.matches;
    root.classList.toggle("zoom", on);
    if (!on) { stage.style.transform = ""; fades.forEach((el) => (el.style.opacity = "")); win.style.borderRadius = ""; copy.style.opacity = ""; copy.style.transform = ""; pin.style.backgroundColor = ""; return; }
    measure();
    frame();
  };
  const onResize = () => { cancelAnimationFrame(raf); raf = 0; enable(); };

  enable();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  wide.addEventListener("change", onResize);
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    wide.removeEventListener("change", onResize);
    cancelAnimationFrame(raf);
    on = false;
    root.classList.remove("zoom");
    stage.style.transform = ""; stage.style.transformOrigin = "";
    fades.forEach((el) => (el.style.opacity = ""));
    win.style.borderRadius = ""; copy.style.opacity = ""; copy.style.transform = ""; pin.style.backgroundColor = "";
  };
}
