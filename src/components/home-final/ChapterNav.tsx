import React, { useEffect, useRef } from "react";
import { CHAPTERS } from "./Chapter";

/* The red thread, always in view: a bar under the main nav with the five
   chapters of a campaign. The chapter you are in is lit, the ones behind you
   are marked done, and a red line runs along the bar as you read down the
   page. Plain anchor links, so it also works without script. */
export const ChapterNav: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const links = [...bar.querySelectorAll<HTMLAnchorElement>("a[data-ch]")];
    const secs = links.map((a) => document.querySelector<HTMLElement>(a.getAttribute("href")!));
    const fill = bar.querySelector<HTMLElement>(".cnav__fill");
    let raf = 0;
    const frame = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let cur = -1;
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < line) cur = i; });
      links.forEach((a, i) => { a.classList.toggle("on", i === cur); a.classList.toggle("done", i < cur); });
      bar.classList.toggle("is-on", cur >= 0);
      if (fill && secs[0] && secs[secs.length - 1]) {
        const a = secs[0]!.getBoundingClientRect().top - line;
        const last = secs[secs.length - 1]!;
        const b = last.getBoundingClientRect().bottom - line;
        const p = Math.min(1, Math.max(0, -a / (b - a)));
        fill.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    frame();
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <nav className="cnav" aria-label="On this page" ref={ref}>
      <div className="cnav__in">
        <ol>
          {CHAPTERS.map((c) => (
            <li key={c.n}><a href={c.href} data-ch={c.n}><i>{c.n}</i>{c.t}</a></li>
          ))}
        </ol>
        <a className="cnav__end" href="#billing">Pricing</a>
      </div>
      <span className="cnav__fill" aria-hidden="true" />
    </nav>
  );
};
