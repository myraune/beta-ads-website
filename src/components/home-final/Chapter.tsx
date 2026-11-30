import React from "react";

/* The chapter mark over each section of the homepage: the same numbered dot
   as the steps in the engine picture, so the page reads as one run of a
   campaign: 01 Format, 02 Streamers, 03 Verify, 04 Report, 05 Results. */
export const Chapter: React.FC<{ n: string; t: string }> = ({ n, t }) => (
  <p className="chap"><i>{n}</i>{t}</p>
);

export const CHAPTERS: { n: string; t: string; href: string }[] = [
  { n: "01", t: "Format", href: "#formats" },
  { n: "02", t: "Streamers", href: "#network" },
  { n: "03", t: "Verify", href: "#verification" },
  { n: "04", t: "Report", href: "#tour" },
  { n: "05", t: "Results", href: "#samsung" },
];
