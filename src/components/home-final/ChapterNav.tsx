import React, { useEffect, useRef } from "react";
import { CHAPTERS } from "./Chapter";

/* The five chapters of a campaign as a small floating pill at the bottom of
   the screen (after Apple's product pages). It steps aside while you scroll
   down and comes back when you scroll up. It shows up once the first chapter
   is reached and leaves as soon as the end of the last one is in view. The chapter you are in is
   lit red, the ones behind you are marked done, and a red line under the
   pill fills as you read. Plain anchor links, so it also works without script.
   (A full-width sticky bar under the nav was tried and removed on 3 Dec.) */
export const ChapterNav: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const links = [...bar.querySelectorAll<HTMLAnchorElement>("a[data-ch]")];
    const secs = links.map((a) => document.querySelector<HTMLElement>(a.getAttribute("href")!));
    const first = secs[0], last = secs[secs.length - 1];
    const fill = bar.querySelector<HTMLElement>(".cpill__fill");
    let raf = 0, lastY = window.scrollY;
    const frame = () => {
      raf = 0;
      // The pill hides while scrolling down (it would sit on the content).
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 6) { bar.classList.toggle("hid", y > lastY); lastY = y; }
      if (!first || !last) return;
      const vh = window.innerHeight, line = vh * 0.45;
      let cur = 0;
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < line) cur = i; });
      links.forEach((a, i) => {
        a.classList.toggle("on", i === cur);
        a.classList.toggle("done", i < cur);
        if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      const a = first.getBoundingClientRect().top, b = last.getBoundingClientRect().bottom;
      bar.classList.toggle("is-on", a < vh * 0.6 && b > vh * 0.92);
      if (fill) fill.style.transform = `scaleX(${Math.min(1, Math.max(0, (line - a) / (b - a))).toFixed(4)})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    frame();
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <nav className="cpill" aria-label="Chapters on this page" ref={ref}>
      <ol>
        {CHAPTERS.map((c) => (
          <li key={c.n}><a href={c.href} data-ch={c.n}><i>{c.n}</i><span>{c.t}</span></a></li>
        ))}
      </ol>
      <span className="cpill__fill" aria-hidden="true" />
    </nav>
  );
};
