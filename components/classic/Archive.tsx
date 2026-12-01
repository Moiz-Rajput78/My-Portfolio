"use client";

import { useState } from "react";
import { PROFILE, PROJECTS } from "../data";
import { Thumb } from "./SelectedWorks";

const ARCHIVE = PROJECTS.slice(4);

const Chevron = () => (
  <svg className="arrow" viewBox="0 0 5 8" aria-hidden="true">
    <path d="M1 7 4 4 1 1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Archive list: hovering a row swaps the sticky preview card on the left. */
export default function Archive() {
  const [active, setActive] = useState(ARCHIVE[0]);

  return (
    <section aria-labelledby="archive-title">
      <div className="archive_all">
        <h2 id="archive-title" className="section_title">
          Archive
        </h2>
        <a className="view_all" href={`${PROFILE.github}?tab=repositories`} target="_blank" rel="noopener noreferrer">
          View All
        </a>
      </div>

      <div className="archive">
        <div className="preview" aria-live="polite">
          <div className="frame" key={active.id}>
            <Thumb p={active} />
          </div>
          <h4>{active.title}</h4>
          <p>{active.desc}</p>
        </div>

        <div className="works_names go">
          {ARCHIVE.map((p) => (
            <a
              key={p.id}
              className="work_row"
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setActive(p)}
              onFocus={() => setActive(p)}
              aria-label={`${p.title} — ${p.linkType === "GitHub" ? "view code" : "live demo"}`}
            >
              <div className="data">
                <p>{p.no}</p>
                <h5>{p.title}</h5>
              </div>
              <div className="tag">{p.filter[0]}</div>
              <Chevron />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
