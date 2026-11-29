"use client";

import { useEffect, useState } from "react";
import { AREAS, type AreaKey } from "./data";
import { AreaIcon } from "./ui/Icons";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

export default function Experience() {
  const [active, setActive] = useState<AreaKey | null>(null);

  // Highlight the area selected from the hero's 3D clusters.
  useEffect(() => {
    let timer = 0;
    const onSelect = (e: Event) => {
      const k = (e as CustomEvent<AreaKey>).detail;
      setActive(k);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setActive(null), 3500);
    };
    window.addEventListener("moiz:area", onSelect);
    return () => {
      window.removeEventListener("moiz:area", onSelect);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          id="experience-title"
          index="04"
          eyebrow="Professional Experience"
          title="Where I"
          accent="work today."
          intro="I currently work at a software house, where my responsibilities bring three disciplines together into one workflow."
        />

        <Reveal className="mt-12">
          <div className="glass relative overflow-hidden rounded-[28px] p-6 md:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan/15 blur-3xl" />

            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan to-violet font-display text-[15px] font-bold text-white">
                  SH
                </span>
                <div>
                  <h3 className="font-display text-[20px] font-bold md:text-[24px]">Software House</h3>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">AI Automation · Web Development · Customer Support</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-widest text-emerald-500">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Current
              </span>
            </div>

            {/* Workflow */}
            <ol className="relative mt-10 grid gap-5 lg:grid-cols-3 lg:gap-6">
              {/* connector beam (desktop: horizontal, mobile: vertical) */}
              <span aria-hidden="true" className="absolute left-[32px] top-6 bottom-6 w-px bg-gradient-to-b from-cyan via-blue to-violet opacity-50 lg:hidden" />
              <svg aria-hidden="true" className="absolute left-[8%] right-[8%] top-[30px] hidden h-2 w-[84%] lg:block" preserveAspectRatio="none" viewBox="0 0 100 2">
                <defs>
                  <linearGradient id="beam" x1="0" x2="1">
                    <stop offset="0" stopColor="#22d3ee" />
                    <stop offset="0.5" stopColor="#3b82f6" />
                    <stop offset="1" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="1" x2="100" y2="1" stroke="url(#beam)" strokeWidth="2" vectorEffect="non-scaling-stroke" className="dash-flow" />
              </svg>

              {AREAS.map((a, i) => {
                const on = active === a.key;
                return (
                  <li key={a.key} className="relative">
                    <Tilt max={5} glare={false} className="h-full">
                      <div
                        className={`h-full rounded-2xl border bg-bg/40 p-5 pl-[72px] transition duration-500 lg:pl-5 ${on ? "" : "border-line/15"}`}
                        style={on ? { borderColor: a.color, boxShadow: `0 0 0 1px ${a.color}, 0 20px 60px -25px ${a.color}` } : undefined}
                      >
                        <span
                          className="absolute left-2 top-5 grid h-12 w-12 place-items-center rounded-xl border bg-bg lg:static lg:mb-5"
                          style={{ borderColor: `${a.color}66`, color: a.color, boxShadow: `0 0 30px -8px ${a.color}` }}
                        >
                          <AreaIcon area={a.key} width={22} height={22} />
                        </span>
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: a.color }}>
                          Step 0{i + 1}
                        </div>
                        <h4 className="mt-1 font-display text-[19px] font-semibold">{a.label}</h4>
                        <p className="mt-2 text-[13.5px] leading-[1.65] text-muted">{a.summary}</p>
                        <ul className="mt-4 space-y-2">
                          {a.points.map((pt) => (
                            <li key={pt} className="flex gap-2.5 text-[13px] leading-[1.5] text-fg/85">
                              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: a.color }} />
                              {pt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Tilt>
                  </li>
                );
              })}
            </ol>

            <p className="relative mt-8 border-t border-line/10 pt-6 text-[13.5px] leading-[1.7] text-muted">
              <span className="font-semibold text-fg">How it connects:</span> supporting customers shows me the real problems,
              web development turns them into working features, and AI automation removes the repetitive work in between.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
