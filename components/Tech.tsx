"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SKILL_GROUPS, TECH_BALLS } from "./data";
import { SceneBoundary, supports3D, useInView } from "./ui/three-utils";
import { TECH_ICONS, type TechIcon } from "./techIcons";
import type { BallSlot } from "./three/TechBalls";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

const TechBalls = dynamic(() => import("./three/TechBalls"), { ssr: false });

const ICONS = TECH_BALLS.map((id) => TECH_ICONS.find((t) => t.id === id)).filter(Boolean) as TechIcon[];

/** Flat logo — shown before WebGL is ready and as the fallback. */
function FlatLogo({ icon }: { icon: TechIcon }) {
  return (
    <span className="grid h-full w-full place-items-center rounded-full bg-[#fff8eb] shadow-[inset_0_-8px_18px_rgba(0,0,0,0.12)]">
      <svg viewBox="0 0 24 24" width="46%" height="46%" aria-hidden="true">
        <path d={icon.path} fill={icon.hex} />
      </svg>
    </span>
  );
}

export default function Tech() {
  const [use3D, setUse3D] = useState(false);
  const [ready, setReady] = useState(false);
  const [slots, setSlots] = useState<BallSlot[]>([]);
  const [radius, setRadius] = useState(40);
  const [wrapRef, inView] = useInView<HTMLDivElement>("200px");
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => setUse3D(supports3D(0)), []);

  // Map every DOM slot to a position in the orthographic scene (1 unit = 1 px, origin = centre).
  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const box = wrap.getBoundingClientRect();
    const next: BallSlot[] = [];
    let r = 40;
    slotRefs.current.forEach((el, i) => {
      if (!el) return;
      const b = el.getBoundingClientRect();
      r = b.width * 0.5 * 0.86;
      next.push({ icon: ICONS[i], x: b.left + b.width / 2 - (box.left + box.width / 2), y: box.top + box.height / 2 - (b.top + b.height / 2) });
    });
    setRadius(r);
    setSlots(next);
  }, [wrapRef]);

  useLayoutEffect(() => {
    if (!use3D) return;
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [use3D, measure, wrapRef]);

  const onReady = useCallback(() => setReady(true), []);
  const fallBack = useCallback(() => {
    setUse3D(false);
    setReady(false);
  }, []);

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          id="skills-title"
          index="03"
          eyebrow="My skills"
          title="Tech"
          accent="Stack."
          intro="Languages, frameworks and tools from my skill set and the projects I've shipped. Drag a ball to spin it."
        />

        <div ref={wrapRef} className="relative mt-14">
          <ul className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10">
            {ICONS.map((icon, i) => (
              <li key={icon.id} className="flex flex-col items-center gap-3">
                <span
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  className={`block aspect-square w-full max-w-[104px] transition-opacity duration-700 ${use3D && ready ? "opacity-0" : "opacity-100"}`}
                >
                  <FlatLogo icon={icon} />
                </span>
                <span className="text-center font-mono text-[11px] text-muted">{icon.name}</span>
              </li>
            ))}
          </ul>
          {use3D && slots.length > 0 && (
            <SceneBoundary onError={fallBack}>
              <TechBalls slots={slots} radius={radius} running={inView} onReady={onReady} />
            </SceneBoundary>
          )}
        </div>

        {/* Skills that have no logo: AI, automation and support practices */}
        <div className="mt-20 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map((g, i) => (
            <Reveal key={g.key} delay={i * 70}>
              <div className="glass relative h-full overflow-hidden rounded-2xl p-5">
                <span className="absolute inset-x-0 top-0 h-[2px]" style={{ background: `linear-gradient(90deg, ${g.color}, transparent)` }} />
                <h3 className="font-display text-[16px] font-semibold">{g.title}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <li key={s.name} className="chip" title={s.sub}>
                      <span className="mr-1.5 font-semibold" style={{ color: g.color }}>
                        {s.code}
                      </span>
                      {s.name}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
