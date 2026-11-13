/**
 * The homepage follows one campaign (Samsung Galaxy S25) from the hero down:
 *
 *   Hero    the overlay is spotlit inside a live stream
 *   Build   on scroll it lifts out of the stream, with its frame, and lands in
 *           the builder preview; then !samsung is typed and the bot reply shows
 *   Live    the same overlay goes live on the wall, stream by stream, and the
 *           verification list ticks over as each checked stream lights up
 *   Report  the completed views count up and the scored chat rows come in
 *
 * "full"  everything, including the scroll-linked flight.
 * "calm"  prefers-reduced-motion: no travel or movement, only opacity, typing
 *         and counting. The overlay fades into the builder instead of flying.
 * "none"  prerender / no window: nothing runs, the static HTML is the end state.
 *
 * Every armed state is set from here and undone in the returned cleanup, so the
 * markup and the prerendered HTML always hold the finished picture.
 */
export type MotionLevel = "full" | "calm" | "none";

/* Order the 25 streams on the wall go live in: scattered, the way a campaign
   start looks, ending with the last few at the edges. Index = row * 5 + col. */
const WALL_ORDER = [12, 3, 7, 18, 0, 22, 9, 15, 5, 20, 1, 24, 10, 13, 6, 19, 2, 23, 11, 16, 4, 21, 8, 14, 17];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function startHomeStory(root: HTMLElement, level: MotionLevel): () => void {
  if (level === "none") return () => {};
  const cleanups: (() => void)[] = [];
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  };
  cleanups.push(() => timers.forEach((id) => window.clearTimeout(id)));
  root.classList.add("story", `story--${level}`);
  cleanups.push(() => root.classList.remove("story", `story--${level}`));

  /** Runs fn once when el is at least `share` visible. */
  const whenSeen = (el: Element | null, share: number, fn: () => void) => {
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); fn(); }
    }, { threshold: share });
    io.observe(el);
    cleanups.push(() => io.disconnect());
  };

  /* ---------- Build: the overlay lands, then the command is typed ---------- */
  const build = root.querySelector<HTMLElement>(".panel--build");
  const pvOv = build?.querySelector<HTMLElement>(".pv-ov") ?? null;
  const code = build?.querySelector<HTMLElement>("code[data-type]") ?? null;
  const field = code?.parentElement ?? null;
  const word = code?.textContent ?? "";
  let typed = false;

  if (code && field) {
    code.textContent = "";
    field.classList.add("typing");
    cleanups.push(() => { code.textContent = word; field.classList.remove("typing"); });
  }
  const typeCommand = () => {
    if (typed || !code || !field) return;
    typed = true;
    [...word].forEach((_, i) => later(() => { code.textContent = word.slice(0, i + 1); }, 380 + i * 75));
    later(() => { field.classList.remove("typing"); build?.classList.add("typed"); }, 380 + word.length * 75 + 260);
  };
  const land = (on: boolean) => {
    build?.classList.toggle("landed", on);
    if (on) typeCommand();
  };

  const spot = root.querySelector<HTMLElement>(".hp-spot");
  let flying = false;
  if (level === "full" && build && pvOv && spot) {
    flying = true;
    // The traveller: the overlay's still frame inside the same corner brackets
    // as the hero spotlight, so it reads as the selection being carried down.
    const fly = document.createElement("div");
    fly.className = "story-fly";
    fly.setAttribute("aria-hidden", "true");
    fly.innerHTML = '<img src="/home/samsung-s25-overlay.webp" alt="" /><span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span>';
    root.appendChild(fly);
    cleanups.push(() => fly.remove());

    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const a = spot.getBoundingClientRect();
      const b = pvOv.getBoundingClientRect();
      // Flight runs from when the spotlight passes 60% of the viewport height
      // to when the builder preview sits at 55%. Both in page coordinates.
      const sA = Math.max(0, a.top + a.height / 2 + y - vh * 0.6);
      const sB = b.top + b.height / 2 + y - vh * 0.55;
      if (sB - sA < 80) { fly.style.opacity = "0"; land(b.top < vh * 0.8); return; }
      const p = clamp01((y - sA) / (sB - sA));
      const t = easeInOut(p);
      // The spotlight box is the start; a square on the overlay's height.
      const aS = Math.min(a.width, a.height) * 1.08;
      const ax = a.left + a.width / 2 - aS / 2, ay = a.top + a.height / 2 - aS / 2;
      const size = aS + (b.width - aS) * t;
      const x = ax + (b.left - ax) * t;
      const top = ay + (b.top - ay) * t;
      const moving = p > 0 && p < 1;
      fly.style.opacity = moving ? "1" : "0";
      fly.style.width = fly.style.height = size + "px";
      // A short lift: the shadow deepens mid-flight and settles on landing.
      const lift = Math.sin(Math.PI * p);
      fly.style.transform = `translate3d(${x}px,${top}px,0) scale(${1 + 0.04 * lift})`;
      fly.style.setProperty("--lift", lift.toFixed(3));
      // The slot it left in the stream dims, and its frame goes with it.
      spot.style.setProperty("--k", Math.min(1, p * 3).toFixed(3));
      land(p >= 1);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      spot.style.removeProperty("--k");
      build.classList.remove("landed", "typed");
    });
  }
  if (!flying && pvOv) {
    whenSeen(pvOv, 0.5, () => land(true));
    cleanups.push(() => build?.classList.remove("landed", "typed"));
  }

  /* ---------- Live: streams go live one by one, rows verify with them ---------- */
  const live = root.querySelector<HTMLElement>(".panel--live");
  const cells = live ? [...live.querySelectorAll<HTMLElement>(".wall-cells span")] : [];
  const count = live?.querySelector<HTMLElement>(".v-n") ?? null;
  const rows = live ? [...live.querySelectorAll<HTMLElement>(".v-list li[data-cell]")] : [];
  if (live && cells.length === 25) {
    live.classList.add("armed");
    if (count) count.textContent = "0";
    const oks = rows.map((r) => r.querySelector<HTMLElement>(".ok"));
    oks.forEach((o) => { if (o) o.textContent = "Checking"; });
    rows.forEach((r) => r.classList.add("wait"));
    cleanups.push(() => {
      live.classList.remove("armed", "done");
      cells.forEach((c) => c.classList.remove("lit"));
      rows.forEach((r) => r.classList.remove("wait"));
      oks.forEach((o) => { if (o) o.textContent = "Verified"; });
      if (count) count.textContent = "25";
    });
    whenSeen(live.querySelector(".wall"), 0.4, () => {
      WALL_ORDER.forEach((cell, n) => later(() => {
        cells[cell].classList.add("lit");
        if (count) count.textContent = String(n + 1);
        rows.forEach((r, i) => {
          if (Number(r.dataset.cell) !== cell) return;
          later(() => { r.classList.remove("wait"); const o = oks[i]; if (o) o.textContent = "Verified"; }, 420);
        });
        if (n === WALL_ORDER.length - 1) later(() => live.classList.add("done"), 500);
      }, 250 + n * 130));
    });
  }

  /* ---------- Report: the views count up, the scored chat comes in ---------- */
  const report = root.querySelector<HTMLElement>(".panel--report");
  const num = report?.querySelector<HTMLElement>(".r-num") ?? null;
  const chat = report ? [...report.querySelectorAll<HTMLElement>(".r-row:not(.r-th)")] : [];
  if (report && num) {
    const final = num.textContent ?? "";
    const target = Number(final.replace(/\D/g, ""));
    report.classList.add("armed");
    num.textContent = "0";
    let raf = 0;
    cleanups.push(() => {
      cancelAnimationFrame(raf);
      num.textContent = final;
      report.classList.remove("armed");
      chat.forEach((r) => r.classList.remove("in"));
    });
    whenSeen(report, 0.35, () => {
      const t0 = performance.now(), dur = 1800;
      const fmt = new Intl.NumberFormat("en-US");
      const tick = (now: number) => {
        const k = clamp01((now - t0) / dur);
        num.textContent = fmt.format(Math.round(target * easeOut(k)));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      chat.forEach((r, i) => later(() => r.classList.add("in"), 300 + i * 380));
    });
  }

  return () => cleanups.forEach((f) => f());
}
