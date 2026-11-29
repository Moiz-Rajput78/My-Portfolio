"use client";

import { useState } from "react";
import { SKILL_GROUPS } from "./data";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

const SIZE = 520;
const CENTER = SIZE / 2;
const RADIUS = 175;

const nodes = SKILL_GROUPS.map((g, i) => {
  const angle = (-90 + i * (360 / SKILL_GROUPS.length)) * (Math.PI / 180);
  const x = CENTER + Math.cos(angle) * RADIUS;
  const y = CENTER + Math.sin(angle) * RADIUS;
  // satellites fan outward from the hub
  const sats = g.items.map((item, j) => {
    const spread = ((j - (g.items.length - 1) / 2) * 28 * Math.PI) / 180;
    const a = angle + spread;
    return { code: item.code, x: x + Math.cos(a) * 62, y: y + Math.sin(a) * 62 };
  });
  return { ...g, x, y, sats };
});

export default function Skills() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          id="skills-title"
          index="02"
          eyebrow="Skills & Stack"
          title="A connected"
          accent="technology ecosystem."
          intro="The languages, frameworks and practices I use to ship AI-powered products, full-stack applications and reliable support workflows."
        />

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Constellation */}
          <Reveal>
            <Tilt max={6} glare={false} className="mx-auto w-full max-w-[520px]">
              <div className="relative aspect-square w-full">
                <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <defs>
                    <radialGradient id="eco-core">
                      <stop offset="0%" stopColor="rgb(var(--c-blue))" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="rgb(var(--c-blue))" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="rgb(var(--c-line))" strokeOpacity="0.12" />
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={RADIUS + 70}
                    fill="none"
                    stroke="rgb(var(--c-line))"
                    strokeOpacity="0.1"
                    strokeDasharray="2 10"
                    className="spin-slow"
                    style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
                  />
                  <circle cx={CENTER} cy={CENTER} r="90" fill="url(#eco-core)" />
                  {nodes.map((n, i) => {
                    const next = nodes[(i + 1) % nodes.length];
                    const on = active === n.key;
                    return (
                      <g key={n.key}>
                        <line x1={n.x} y1={n.y} x2={next.x} y2={next.y} stroke="rgb(var(--c-line))" strokeOpacity="0.12" />
                        <line
                          x1={CENTER}
                          y1={CENTER}
                          x2={n.x}
                          y2={n.y}
                          stroke={n.color}
                          strokeOpacity={on ? 0.95 : 0.35}
                          strokeWidth={on ? 2 : 1.2}
                          className="dash-flow"
                          style={{ transition: "all .35s" }}
                        />
                        {n.sats.map((s) => (
                          <g key={s.code + s.x} opacity={on ? 1 : active ? 0.3 : 0.75} style={{ transition: "opacity .35s" }}>
                            <line x1={n.x} y1={n.y} x2={s.x} y2={s.y} stroke={n.color} strokeOpacity="0.4" />
                            <circle cx={s.x} cy={s.y} r="13" fill="rgb(var(--c-bg))" stroke={n.color} strokeOpacity="0.8" />
                            <text
                              x={s.x}
                              y={s.y + 3.5}
                              textAnchor="middle"
                              fontSize="9"
                              fontFamily="JetBrains Mono, monospace"
                              fill="rgb(var(--c-fg))"
                            >
                              {s.code}
                            </text>
                          </g>
                        ))}
                      </g>
                    );
                  })}
                </svg>

                {/* Core */}
                <div className="absolute left-1/2 top-1/2 grid h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-cyan/40 bg-bg/70 text-center shadow-[0_0_60px_-10px_rgb(var(--c-cyan)/0.6)] backdrop-blur">
                  <div>
                    <div className="font-display text-[clamp(13px,2.4vw,18px)] font-bold">&lt;Moiz/&gt;</div>
                    <div className="font-mono text-[clamp(7px,1.3vw,9px)] uppercase tracking-[0.2em] text-cyan">core stack</div>
                  </div>
                </div>

                {/* Category nodes */}
                {nodes.map((n) => {
                  const on = active === n.key;
                  return (
                    <button
                      key={n.key}
                      type="button"
                      onMouseEnter={() => setActive(n.key)}
                      onMouseLeave={() => setActive(null)}
                      onFocus={() => setActive(n.key)}
                      onBlur={() => setActive(null)}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${(n.x / SIZE) * 100}%`, top: `${(n.y / SIZE) * 100}%` }}
                      aria-label={`${n.title}: ${n.items.map((i) => i.name).join(", ")}`}
                    >
                      <span
                        className={`glass block whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.12em] transition duration-300 sm:px-3 sm:text-[10.5px] ${
                          on ? "scale-110 text-fg" : "text-muted"
                        }`}
                        style={{ borderColor: on ? n.color : undefined, boxShadow: on ? `0 0 28px -6px ${n.color}` : undefined }}
                      >
                        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: n.color }} />
                        {n.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Tilt>
          </Reveal>

          {/* Category cards */}
          <div className="grid gap-4 sm:grid-cols-2">
            {SKILL_GROUPS.map((g, i) => {
              const on = active === g.key;
              return (
                <Reveal key={g.key} delay={i * 60}>
                  <div
                    onMouseEnter={() => setActive(g.key)}
                    onMouseLeave={() => setActive(null)}
                    className="glass relative h-full overflow-hidden rounded-2xl p-5 transition duration-300 hover:-translate-y-1"
                    style={{ borderColor: on ? g.color : undefined, boxShadow: on ? `0 18px 50px -22px ${g.color}` : undefined }}
                  >
                    <span className="absolute inset-x-0 top-0 h-[2px]" style={{ background: `linear-gradient(90deg, ${g.color}, transparent)` }} />
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-[16px] font-semibold">{g.title}</h3>
                      <span className="font-mono text-[10px] text-dim">{String(g.items.length).padStart(2, "0")}</span>
                    </div>
                    <ul className="mt-4 space-y-2.5">
                      {g.items.map((s) => (
                        <li key={s.name} className="flex items-center gap-3">
                          <span
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-[10px] font-semibold"
                            style={{ background: `${g.color}1f`, color: g.color }}
                          >
                            {s.code}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13.5px] font-medium leading-tight">{s.name}</span>
                            <span className="block font-mono text-[10px] uppercase tracking-wide text-dim">{s.sub}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
