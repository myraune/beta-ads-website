import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { A, Arrow } from "./FinalChrome";
import { Chapter } from "./Chapter";
import { BuildPanel, LivePanel, ReportPanel } from "./panels";

/* Build, Live and Report as one section with tabs (after "One layer underneath
   everything" on enlacelabs.ai): the list on the left, one big panel on the
   right. Hidden panels are display:none, so each panel's own scene
   (homeStory.ts) plays when its tab is opened. Under full motion the tabs move
   on by themselves while the section is on screen, until someone picks one. */

const TABS = [
  { id: "build", t: "Build the campaign", d: "Your creative becomes an animated overlay with its own chat command, so viewers type !yourbrand and get the link. Add a poll if you want one.", links: [["/campaign-builder", "Campaign builder"]] },
  { id: "live", t: "Every stream checked on air", d: "The overlay runs on all your streamers at once. Each stream is checked while it is live, and a play that did not happen is not billed.", links: [["/campaign-compliance", "Setup verification"]] },
  { id: "report", t: "A report you can forward", d: "Live in your own dashboard while the campaign runs, and one PDF when it ends: views per streamer, clicks and every brand mention in chat.", links: [["/livestream-chat-engagement", "Chat tracking"], ["/reporting", "Reporting"]] },
] as const;

const AUTO_MS = 9000;

export const ShowSection: React.FC = () => {
  const [on, setOn] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const picked = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      el.classList.toggle("ticking", e.isIntersecting && !picked.current);
      if (e.isIntersecting && !picked.current) timer = window.setInterval(() => setOn((n) => (n + 1) % TABS.length), AUTO_MS);
    }, { threshold: 0.45 });
    io.observe(el);
    return () => { io.disconnect(); window.clearInterval(timer); };
  }, []);

  // The three panels and the open tab texts differ in height. Reserve the
  // tallest of each, so switching tabs never moves the rest of the page. The
  // hidden panes are shown, measured and hidden again inside one task, so the
  // browser never paints them and their scenes do not start.
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const st = stage.current, tb = tabs.current;
    if (!st || !tb) return;
    const measure = () => {
      st.style.minHeight = tb.style.minHeight = "";
      let ph = 0, th = 0;
      for (const el of Array.from(st.children) as HTMLElement[]) {
        const was = el.hidden; el.hidden = false; ph = Math.max(ph, el.offsetHeight); el.hidden = was;
      }
      const items = Array.from(tb.children) as HTMLElement[];
      const open = items.map((el) => el.classList.contains("on"));
      items.forEach((el, k) => {
        items.forEach((o, j) => o.classList.toggle("on", j === k));
        th = Math.max(th, tb.offsetHeight);
      });
      items.forEach((el, k) => el.classList.toggle("on", open[k]));
      st.style.minHeight = `${ph}px`;
      tb.style.minHeight = `${th}px`;
    };
    measure();
    let w = st.offsetWidth;
    const ro = new ResizeObserver(() => { if (st.offsetWidth !== w) { w = st.offsetWidth; measure(); } });
    ro.observe(st);
    window.addEventListener("load", measure);
    document.fonts?.ready.then(measure);
    return () => { ro.disconnect(); window.removeEventListener("load", measure); };
  }, []);

  const pick = (i: number) => {
    picked.current = true;
    ref.current?.classList.remove("ticking");
    setOn(i);
  };

  return (
    <section className="prod" id="tour" ref={ref}>
      <header className="wide-h">
        <div>
          <Chapter n="04" t="Report" />
          <h2><b>The screens</b> <span>your team logs into.</span></h2>
        </div>
        <div>
          <p>Build the overlay, watch every stream go live and forward the report when it ends. Pick a step, or let it run.</p>
          <A className="pbtn" href="/reporting">See it in the platform <Arrow /></A>
        </div>
      </header>
      <div className="prod__grid">
        <div className="prod__tabs" role="tablist" aria-label="Product" ref={tabs}>
          {TABS.map((t, i) => (
            <div className={`prod__tab${i === on ? " on" : ""}`} key={t.id}>
              <button type="button" role="tab" id={`tab-${t.id}`} aria-selected={i === on} aria-controls={t.id} onClick={() => pick(i)}>
                <span className="prod__bar" aria-hidden="true"><i key={on} /></span>
                {t.t}
              </button>
              <div className="prod__more">
                <p>{t.d}</p>
                <div className="qlinks">
                  {t.links.map(([href, label]) => <A className="qlink" href={href} key={href}>{label} <Arrow /></A>)}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="prod__stage" ref={stage}>
          <div className="prod__pane" id="build" role="tabpanel" aria-labelledby="tab-build" hidden={on !== 0}><BuildPanel lazyMedia reveal={false} /></div>
          <div className="prod__pane" id="live" role="tabpanel" aria-labelledby="tab-live" hidden={on !== 1}><LivePanel lazyMedia reveal={false} /></div>
          <div className="prod__pane" id="report" role="tabpanel" aria-labelledby="tab-report" hidden={on !== 2}><ReportPanel reveal={false} /></div>
        </div>
      </div>
    </section>
  );
};
