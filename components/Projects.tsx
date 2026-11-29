"use client";

import Image from "next/image";
import { useState } from "react";
import { PROJECT_FILTERS, PROJECTS } from "./data";
import ProjectVisual from "./ProjectVisual";
import { ArrowRight, ArrowUpRight, GitHubIcon } from "./ui/Icons";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

type Filter = (typeof PROJECT_FILTERS)[number];

/** Hashtag colours rotate like the reference design. */
const TAG_COLORS = ["text-cyan", "text-violet", "text-pink-400", "text-emerald-400", "text-blue", "text-amber-400"];

export default function Projects() {
  const [filter, setFilter] = useState<Filter>("All");
  const filtered = PROJECTS.filter((p) => filter === "All" || p.filter.includes(filter));

  return (
    <section id="work" aria-labelledby="work-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          id="work-title"
          index="04"
          eyebrow="selected work 2026"
          title="work"
          intro="These projects showcase my skills through real-world examples. Each one has a short description, its tech stack and a link to the live demo or code — AI agents, RAG assistants, meeting intelligence, computer vision and full-stack web apps."
        />

        <Reveal className="mt-8 flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Filter projects" className="glass inline-flex flex-wrap gap-1 rounded-full p-1">
            {PROJECT_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`h-9 rounded-full px-4 font-mono text-[11px] uppercase tracking-widest transition duration-300 ${
                  filter === f ? "bg-gradient-to-r from-cyan to-violet text-white shadow-[0_6px_20px_-6px_rgb(var(--c-violet)/0.8)]" : "text-muted hover:text-fg"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px] text-dim" aria-live="polite">
            — {filtered.length} builds
          </span>
        </Reveal>

        <ul className="mt-12 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => (
            <Reveal as="li" key={p.id} from="zoom" delay={(i % 3) * 120}>
              <Tilt max={12} className="group h-full rounded-2xl">
                <article className="flex h-full flex-col rounded-2xl border border-line/10 bg-surface p-5 shadow-[0_30px_80px_-40px_rgb(0_0_0/0.7)] transition-colors duration-300 group-hover:border-violet/40">
                  {/* preview */}
                  <div className="relative h-[210px] w-full overflow-hidden rounded-2xl">
                    {p.image ? (
                      <Image src={p.image} alt={`${p.title} screenshot`} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover object-top transition duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="absolute inset-0" style={{ background: `radial-gradient(120% 120% at 0% 0%, ${p.accent[0]}55, transparent 60%), radial-gradient(120% 120% at 100% 100%, ${p.accent[1]}55, transparent 60%), rgb(var(--c-bg))` }}>
                        <div className="absolute inset-0 p-4 transition-transform duration-700 group-hover:scale-105">
                          <ProjectVisual kind={p.visual} a={p.accent[0]} b={p.accent[1]} />
                        </div>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 font-display text-[11px] font-bold text-white backdrop-blur">{p.no}</span>
                    {p.badge && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-gradient-to-r from-cyan to-violet px-2.5 py-1 font-mono text-[9.5px] font-bold uppercase tracking-widest text-white">
                        {p.badge}
                      </span>
                    )}
                    {/* hover action (like the reference GitHub bubble) */}
                    <a
                      href={p.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${p.linkType}: ${p.title}`}
                      className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#1e1b4b] to-black text-white shadow-lg transition hover:scale-110"
                    >
                      {p.linkType === "GitHub" ? <GitHubIcon width={18} height={18} /> : <ArrowUpRight width={18} height={18} />}
                    </a>
                  </div>

                  <div className="mt-5 flex-1">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan">{p.category}</p>
                    <h3 className="mt-1.5 font-display text-[22px] font-bold leading-tight text-fg">{p.title}</h3>
                    <p className="mt-2 text-[14px] leading-[1.65] text-muted">{p.desc}</p>
                    <p className="mt-3 border-l-2 border-violet/60 pl-3 text-[12.5px] leading-[1.6] text-fg/75">{p.highlight}</p>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1" aria-label="Technology stack">
                    {p.tech.map((t, j) => (
                      <li key={t} className={`text-[13px] ${TAG_COLORS[j % TAG_COLORS.length]}`}>
                        #{t.toLowerCase().replace(/[\s.]+/g, "")}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${p.linkType === "Live Demo" ? "btn-primary" : "btn-ghost"} mt-5 h-10 w-fit px-5 text-[13px]`}
                  >
                    {p.linkType === "GitHub" && <GitHubIcon width={15} height={15} />}
                    {p.linkType === "Live Demo" ? "Live Demo" : "View Code"}
                    <ArrowUpRight />
                  </a>
                </article>
              </Tilt>
            </Reveal>
          ))}

          <Reveal as="li" from="zoom">
            <div className="grid h-full min-h-[320px] place-items-center rounded-2xl border border-dashed border-line/25 p-8 text-center">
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
