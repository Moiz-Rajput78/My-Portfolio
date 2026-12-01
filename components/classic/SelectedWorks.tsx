"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { PROJECTS, type Project } from "../data";
import ProjectVisual from "../ProjectVisual";

export const SELECTED = PROJECTS.slice(0, 4);
const SLOT = ["s1", "s2", "s3", "s4"] as const;

export function Thumb({ p }: { p: Project }) {
  return p.image ? (
    <Image src={p.image} alt={`${p.title} screenshot`} fill sizes="(max-width: 768px) 80vw, 500px" />
  ) : (
    <div
      className="vis"
      style={{
        background: `radial-gradient(120% 120% at 0% 0%, ${p.accent[0]}55, transparent 60%), radial-gradient(120% 120% at 100% 100%, ${p.accent[1]}55, transparent 60%), #181818`,
      }}
    >
      <ProjectVisual kind={p.visual} a={p.accent[0]} b={p.accent[1]} />
    </div>
  );
}

/**
 * "Selected Works": the section is pinned while the cards slide sideways with the scroll
 * (GSAP ScrollTrigger, scrubbed). On reduced-motion it falls back to a native horizontal scroller.
 */
export default function SelectedWorks() {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !outer.current || !inner.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const dist = () => Math.max(0, inner.current!.scrollWidth - outer.current!.clientWidth);
      const tween = gsap.fromTo(
        inner.current,
        { x: 0 },
        {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: outer.current,
            start: "top top",
            end: () => `+=${dist() + window.innerHeight * 0.4}`,
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        }
      );
      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <section id="projects" aria-labelledby="works-title">
      <div ref={outer}>
        <h2 id="works-title" className="section_title scroll-title">
          Selected Works
        </h2>
        <div ref={inner} className="scroll-inner">
          {SELECTED.map((p, i) => (
            <div key={p.id} className={`scroll-card ${SLOT[i]} view`}>
              <a className="work" href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} — ${p.linkType}`}>
                <div className="thumb">
                  <Thumb p={p} />
                </div>
                <h5>{p.title}</h5>
                <p>{p.desc}</p>
                <div className="divider" />
                <span className="cat">{p.category}</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
