import React, { useEffect, useRef, useState } from "react";
import { A, Arrow } from "./FinalChrome";
import { KickMark, TwitchMark, YouTubeMark } from "./marks";
import { S25FormatPanel, ProfilePanel, ClipReviewPanel, S25ReportPanel } from "./product-panels";
import "./steps.css";

/* "Four steps, one login" told through one real campaign, Samsung Galaxy S25
   Ultra (21 Mar to 15 May 2025: 500,131 completed views, 43 streamers, 14,642
   clicks), with one large readable product panel per step. Two layouts to
   compare (?steps=tabs, ?steps=metro): tabs on the left, or a metro line
   where the three inputs meet, run through four stations and split onto the
   three platforms. Both advance on their own while on screen and stop for
   good once someone picks a step. Reduced motion and the prerender: step 1,
   still. The stage eases to the height of the step on show. */

const STEPS = [
  { t: "Format", d: "Rich Media overlay with a !samsung chat command.", P: S25FormatPanel },
  { t: "Streamers", d: "43 streamers picked in Streamer Explorer.", P: ProfilePanel },
  { t: "Verify", d: "Every stream checked: overlay on screen, play clipped.", P: () => <ClipReviewPanel variant="clean" /> },
  { t: "Report", d: "500,131 completed views and 14,642 clicks.", P: S25ReportPanel },
];
const TICK = 7000;

function useSteps() {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const [auto, setAuto] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || navigator.webdriver || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAuto(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const playing = auto && seen;
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setOn((i) => (i + 1) % STEPS.length), TICK);
    return () => window.clearTimeout(t);
  }, [playing, on]);
  const pick = (i: number) => { setAuto(false); setOn(i); };
  return { ref, on, pick, playing };
}

const Head = () => (
  <header className="wide-h">
    <h2><b>Creative in, report out.</b> <span>Four steps, one login.</span></h2>
    <div>
      <p>Find the streamers, launch the overlay and read the report. One login for Twitch, YouTube and Kick.</p>
      <div className="qlinks">
        <A className="pbtn" href="/campaign-builder">See it in the platform <Arrow /></A>
        <A className="qlink" href="/streamer-explorer">Streamer Explorer <Arrow /></A>
      </div>
    </div>
  </header>
);

/* The stage takes the height of the step on show and eases to the next one,
   so a short panel never sits in an empty box sized for the tallest. */
const Stage: React.FC<{ on: number; id: string }> = ({ on, id }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | undefined>(undefined);
  useEffect(() => {
    const pane = ref.current?.children[on] as HTMLElement | undefined;
    if (!pane || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => setH(pane.offsetHeight));
    ro.observe(pane);
    return () => ro.disconnect();
  }, [on]);
  return (
    <div className="stp__stage" ref={ref} style={h ? { height: h } : undefined}>
      {STEPS.map(({ t, P }, i) => (
        <div
          key={t}
          id={`${id}-p${i}`}
          role="tabpanel"
          aria-labelledby={`${id}-t${i}`}
          className={`stp__pane${i === on ? " on" : ""}`}
          aria-hidden={i !== on}
          {...(i !== on ? { inert: "" } : {})}
        >
          <P />
        </div>
      ))}
    </div>
  );
};

const CAMP = "One real campaign: Samsung Galaxy S25 Ultra, 21 Mar to 15 May 2025.";

/* ── A. Tabs ─────────────────────────────────────────────────────────────── */

export const StepsTabs: React.FC = () => {
  const { ref, on, pick, playing } = useSteps();
  return (
    <section className={`eng stp stp--tabs${playing ? " playing" : ""}`} id="how" aria-label="How a campaign runs" ref={ref}>
      <Head />
      <div className="stp__grid">
          <div className="stp__list" role="tablist" aria-label="Campaign steps">
            {STEPS.map((s, i) => (
              <button
                key={s.t}
                id={`stp-t${i}`}
                role="tab"
                type="button"
                aria-selected={i === on}
                aria-controls={`stp-p${i}`}
                className={`stp__tab${i === on ? " on" : ""}`}
                onClick={() => pick(i)}
              >
                <i className="num">{i + 1}</i>
                <b>{s.t}</b>
                <span>{s.d}</span>
                <span className="stp__bar" aria-hidden="true"><i key={on} /></span>
              </button>
            ))}
          </div>
        <Stage on={on} id="stp" />
        <p className="stp__camp">{CAMP}</p>
      </div>
    </section>
  );
};

/* ── B. Metro line ───────────────────────────────────────────────────────── */

const IN = ["Your creative", "Your link", "Your market"];
const OUT: [string, React.FC][] = [["Twitch", TwitchMark], ["YouTube", YouTubeMark], ["Kick", KickMark]];

/* Three wires meeting in one point (or splitting from it), drawn at the real
   pixel width so the stroke never stretches. */
const Fork: React.FC<{ out?: boolean; hot: boolean }> = ({ out, hot }) => {
  const ref = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(80);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(([e]) => { const n = Math.round(e.contentRect.width); if (n > 0) setW(n); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ys = [18, 60, 102];
  const d = ys.map((y) => (out ? `M0 60 C${w / 2} 60 ${w / 2} ${y} ${w} ${y}` : `M0 ${y} C${w / 2} ${y} ${w / 2} 60 ${w} 60`));
  return (
    <svg ref={ref} className={`stp__fork${hot ? " hot" : ""}`} viewBox={`0 0 ${w} 120`} aria-hidden="true">
      {d.map((p) => <path key={p} d={p} />)}
      {d.map((p) => <path key={`h${p}`} className="h" d={p} pathLength={1} />)}
    </svg>
  );
};

export const StepsMetro: React.FC = () => {
  const { ref, on, pick, playing } = useSteps();
  return (
    <section className={`eng stp stp--metro${playing ? " playing" : ""}`} id="how" aria-label="How a campaign runs" ref={ref}>
      <Head />
      <div className="stp__map">
        <ul className="stp__ends stp__ends--in" aria-label="You bring">
          {IN.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <Fork hot />
        <div className="stp__line" role="tablist" aria-label="Campaign steps" style={{ "--on": on } as React.CSSProperties}>
          <span className="stp__track" aria-hidden="true"><i /></span>
          {STEPS.map((s, i) => (
            <button
              key={s.t}
              id={`stm-t${i}`}
              role="tab"
              type="button"
              aria-selected={i === on}
              aria-controls={`stm-p${i}`}
              className={`stp__stn${i === on ? " on" : ""}${i < on ? " done" : ""}`}
              onClick={() => pick(i)}
            >
              <i className="num">{i + 1}</i>
              <b>{s.t}</b>
            </button>
          ))}
        </div>
        <Fork out hot={on === STEPS.length - 1} />
        <ul className="stp__ends stp__ends--out" aria-label="Plays on">
          {OUT.map(([t, M]) => <li key={t}><span className="stp__mark"><M /></span>{t}</li>)}
        </ul>
      </div>
      <p className="stp__cap" aria-live="polite"><b>{on + 1}. {STEPS[on].t}</b> {STEPS[on].d}</p>
      <Stage on={on} id="stm" />
      <p className="stp__camp stp__camp--c">{CAMP}</p>
    </section>
  );
};
