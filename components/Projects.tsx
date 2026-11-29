"use client";

import { useState } from "react";
import { PROJECT_FILTERS, PROJECTS } from "./data";
import ProjectVisual from "./ProjectVisual";
import { ArrowRight, ArrowUpRight, GitHubIcon } from "./ui/Icons";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

type Filter = (typeof PROJECT_FILTERS)[number];

export default function Projects() {
  const [filter, setFilter] = useState<Filter>("All");
  const filtered = PROJECTS.filter((p) => filter === "All" || p.filter.includes(filter));

  return (
    <section id="work" aria-labelledby="work-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="work-title"
            index="03"
            eyebrow="Selected Work 2026"
            title="Featured"
            accent="projects."
            intro="AI agents, RAG assistants, meeting intelligence, computer vision and full-stack web apps — each one built to solve a real problem."
          />
          <Reveal>
            <div role="group" aria-label="Filter projects" className="glass inline-flex flex-wrap gap-1 rounded-full p-1">
              {PROJECT_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  aria-pressed={filter === f}
                  className={`h-9 rounded-full px-4 font-mono text-[11px] uppercase tracking-widest transition duration-300 ${
                    filter === f ? "bg-gradient-to-r from-cyan to-blue text-white shadow-[0_6px_20px_-6px_rgb(var(--c-blue)/0.8)]" : "text-muted hover:text-fg"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <p className="mt-3 text-right font-mono text-[11px] text-dim" aria-live="polite">
              — {filtered.length} builds
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => (
            <Reveal as="li" key={p.id} delay={(i % 3) * 80}>
              <Tilt max={6} className="glass group flex h-full flex-col rounded-[24px] hover:border-cyan/40 hover:shadow-[0_30px_70px_-35px_rgb(var(--c-blue)/0.8)]">
                <article className="flex h-full flex-col">
                  <div className="depth-sm relative h-[160px] overflow-hidden rounded-t-[24px] border-b border-line/10">
                    <div
                      className="absolute inset-0 opacity-25 transition-opacity duration-500 group-hover:opacity-40"
                      style={{ background: `radial-gradient(120% 120% at 0% 0%, ${p.accent[0]}, transparent 60%), radial-gradient(120% 120% at 100% 100%, ${p.accent[1]}, transparent 60%)` }}
                    />
                    <div className="absolute inset-0 p-3 transition-transform duration-700 group-hover:scale-[1.04]">
                      <ProjectVisual kind={p.visual} a={p.accent[0]} b={p.accent[1]} />
                    </div>
                    <span className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/40 font-display text-[12px] font-bold text-white backdrop-blur">
                      {p.no}
                    </span>
                    {p.badge && (
                      <span className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-cyan to-violet px-2.5 py-1 font-mono text-[9.5px] font-bold uppercase tracking-widest text-white">
                        {p.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan">{p.category}</div>
                    <h3 className="mt-2 font-display text-[21px] font-bold leading-[1.15] tracking-[-0.02em]">{p.title}</h3>
                    <p className="mt-3 text-[13.5px] leading-[1.65] text-muted">{p.desc}</p>
                    <p className="mt-3 border-l-2 border-cyan/60 pl-3 text-[12.5px] leading-[1.6] text-fg/80">{p.highlight}</p>

                    <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technology stack">
                      {p.tech.map((t) => (
                        <li key={t} className="chip">
                          {t}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-6">
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={p.linkType === "Live Demo" ? "btn-primary h-10 px-5 text-[13px]" : "btn-ghost h-10 px-5 text-[13px]"}
                        aria-label={`${p.linkType}: ${p.title} (opens in a new tab)`}
                      >
                        {p.linkType === "GitHub" && <GitHubIcon width={15} height={15} />}
                        {p.linkType}
                        <ArrowUpRight />
                      </a>
                    </div>
                  </div>
                </article>
              </Tilt>
            </Reveal>
          ))}

          <Reveal as="li" delay={80}>
            <div className="grid h-full min-h-[280px] place-items-center rounded-[24px] border border-dashed border-line/25 p-8 text-center">
              <div>
                <div className="font-display text-[22px] font-bold tracking-tight">More in 2026</div>
                <p className="mt-2 text-[13px] leading-[1.6] text-muted">8 projects shipped • building RAG, vision &amp; full-stack tools daily.</p>
                <a href="#contact" className="btn-ghost mt-6 h-10 px-5 text-[13px]">
                  Let&apos;s build <ArrowRight />
                </a>
              </div>
            </div>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
