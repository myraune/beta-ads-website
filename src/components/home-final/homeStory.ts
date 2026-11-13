/**
 * Homepage motion. Each section plays its own short scene once, when it is seen:
 *
 *   Hero    on load: the headline comes in word by word, the spotlight locks
 *           onto the overlay in the stream, it is marked verified, and the chat
 *           fills in until a viewer types !samsung and the bot answers
 *   Build   the steps tick through to Format, the Glorious overlay appears on
 *           the preview, !glorious is typed and answered, the poll fills in
 *   Live    the wall goes live stream by stream, the verification rows with it
 *   Report  the completed views count up, the scored chat comes in row by row
 *   Cases   each headline number counts up
 *   All headings come in word by word; the big panels grow into place on scroll.
 *
 * "full"  everything.
 * "calm"  prefers-reduced-motion: only opacity, typing and counting. Nothing
 *         moves, scales or blurs, and videos keep their poster (HomeFinal).
 * "none"  prerender: nothing runs, so the static HTML is the finished page.
 *
 * Every armed state is set from here and undone in the returned cleanup.
 */
export type MotionLevel = "full" | "calm" | "none";

/* The order the 25 wall streams go live in (index = row * 5 + col). */
const WALL_ORDER = [12, 3, 7, 18, 0, 22, 9, 15, 5, 20, 1, 24, 10, 13, 6, 19, 2, 23, 11, 16, 4, 21, 8, 14, 17];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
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
  /** Adds a class now and removes it on cleanup. */
  const arm = (el: Element | null | undefined, cls: string) => {
    if (!el) return;
    el.classList.add(cls);
    cleanups.push(() => el.classList.remove(cls));
  };
  /** Types el's text out, then calls done. The full text comes back on cleanup. */
  const typer = (el: HTMLElement | null | undefined) => {
    if (!el) return (_at: number, done?: () => void) => done?.();
    const word = el.textContent ?? "";
    const field = el.parentElement;
    el.textContent = "";
    field?.classList.add("typing");
    cleanups.push(() => { el.textContent = word; field?.classList.remove("typing"); });
    return (at: number, done?: () => void) => {
      [...word].forEach((_, i) => later(() => { el.textContent = word.slice(0, i + 1); }, at + i * 75));
      later(() => { field?.classList.remove("typing"); done?.(); }, at + word.length * 75 + 240);
    };
  };

  /* ---------- Headings: word by word ---------- */
  root.querySelectorAll("[data-words]").forEach((h) => {
    arm(h, "words");
    if (h.tagName === "H1") later(() => h.classList.add("in"), 120);
    else whenSeen(h, 0.6, () => h.classList.add("in"));
    cleanups.push(() => h.classList.remove("in"));
  });

  /* ---------- Hero: spotlight locks on, chat fills in ---------- */
  const spot = root.querySelector<HTMLElement>(".hp-spot");
  arm(spot, "armed");
  later(() => spot?.classList.add("lock"), 900);
  later(() => spot?.classList.add("ok"), 1700);
  cleanups.push(() => spot?.classList.remove("lock", "ok"));
  const msgs = [...root.querySelectorAll<HTMLElement>(".hp-msgs li")];
  msgs.forEach((m) => arm(m, "wait"));
  // Small talk arrives quickly, then the command, the answer and a reaction.
  const at = [400, 650, 950, 1250, 1500, 1800, 2100, 2900, 3700, 4900];
  msgs.forEach((m, i) => later(() => m.classList.remove("wait"), at[i] ?? 4900 + (i - 9) * 400));

  /* ---------- Build: steps tick through, overlay, command, poll ---------- */
  const build = root.querySelector<HTMLElement>(".panel--build");
  if (build) {
    const steps = [...build.querySelectorAll<HTMLElement>(".steps li")];
    const original = steps.map((s) => s.className);
    steps.forEach((s, i) => { s.className = i === 0 ? "on" : ""; });
    cleanups.push(() => steps.forEach((s, i) => { s.className = original[i]; }));
    arm(build, "armed");
    const type = typer(build.querySelector<HTMLElement>("code[data-type]"));
    const opts = [...build.querySelectorAll<HTMLElement>(".opt, .field.q")];
    opts.forEach((o) => arm(o, "wait"));
    whenSeen(build, 0.35, () => {
      original.forEach((cls, i) => later(() => {
        steps[i].className = cls;
        if (steps[i + 1] && original[i] === "done") steps[i + 1].className = "on";
      }, 200 + i * 260));
      later(() => build.classList.add("landed"), 900);
      type(1300, () => {
        build.classList.add("typed");
        opts.forEach((o, i) => later(() => o.classList.remove("wait"), 500 + i * 260));
      });
    });
    cleanups.push(() => build.classList.remove("landed", "typed"));
  }

  /* ---------- Live: streams go live one by one, rows verify with them ---------- */
  const live = root.querySelector<HTMLElement>(".panel--live");
  const cells = live ? [...live.querySelectorAll<HTMLElement>(".wall-cells span")] : [];
  if (live && cells.length === 25) {
    const count = live.querySelector<HTMLElement>(".v-n");
    const rows = [...live.querySelectorAll<HTMLElement>(".v-list li[data-cell]")];
    const oks = rows.map((r) => r.querySelector<HTMLElement>(".ok"));
    live.classList.add("armed");
    if (count) count.textContent = "0";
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

  /* ---------- Counting numbers: report total and case headlines ---------- */
  const countUp = (node: Text | HTMLElement, dur: number) => {
    const final = node.textContent ?? "";
    const m = final.match(/^([\d,]+)(.*)$/);
    if (!m) return () => {};
    const target = Number(m[1].replace(/,/g, "")), tail = m[2];
    const fmt = new Intl.NumberFormat("en-US");
    node.textContent = "0" + tail;
    let raf = 0;
    cleanups.push(() => { cancelAnimationFrame(raf); node.textContent = final; });
    return () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = clamp01((now - t0) / dur);
        node.textContent = fmt.format(Math.round(target * easeOut(k))) + tail;
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
  };

  const report = root.querySelector<HTMLElement>(".panel--report");
  const num = report?.querySelector<HTMLElement>(".r-num");
  if (report && num) {
    const go = countUp(num, 1800);
    const chat = [...report.querySelectorAll<HTMLElement>(".r-row:not(.r-th)")];
    arm(report, "armed");
    cleanups.push(() => chat.forEach((r) => r.classList.remove("in")));
    whenSeen(report, 0.35, () => {
      go();
      chat.forEach((r, i) => later(() => r.classList.add("in"), 300 + i * 380));
    });
  }

  const cases = root.querySelector("#samsung .cases");
  const caseNums = cases ? [...cases.querySelectorAll<HTMLElement>(".case__n")] : [];
  const starts = caseNums.map((n) => (n.firstChild instanceof Text ? countUp(n.firstChild, 1400) : () => {}));
  whenSeen(cases, 0.25, () => starts.forEach((go, i) => later(go, i * 90)));

  /* ---------- Full motion only: big surfaces grow into place on scroll ---------- */
  if (level === "full") {
    const grow = [...root.querySelectorAll<HTMLElement>(".tour .panel, .scfilm > video")];
    grow.forEach((g) => arm(g, "grow"));
    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      grow.forEach((g) => {
        const top = g.getBoundingClientRect().top;
        // From 0.94 when its top enters the screen to 1 when it reaches 45%.
        const p = clamp01((vh - top) / (vh * 0.55));
        g.style.transform = p >= 1 ? "" : `scale(${(0.94 + 0.06 * easeOut(p)).toFixed(4)})`;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      grow.forEach((g) => { g.style.transform = ""; });
    });
  }

  return () => cleanups.forEach((f) => f());
}
