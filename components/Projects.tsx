import Image from "next/image";
import { PROJECTS, type Project } from "./data";
import ProjectVisual from "./ProjectVisual";
import { ArrowUpRight, GitHubIcon } from "./ui/Icons";
import Reveal from "./ui/Reveal";

const FEATURED = PROJECTS.slice(0, 4);
const ARCHIVE = PROJECTS.slice(4);

const linkLabel = (p: Project) => (p.linkType === "Live Demo" ? "Live demo" : "View code");

function FeaturedCard({ p, i }: { p: Project; i: number }) {
  return (
    <Reveal as="li" from="zoom" delay={(i % 2) * 120} className={i % 2 === 1 ? "md:mt-16" : ""}>
      <a
        href={p.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${p.title} — ${linkLabel(p)}`}
        className="group block"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-line/15">
          {p.image ? (
            <Image
              src={p.image}
              alt={`${p.title} screenshot`}
              fill
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover object-top transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(120% 120% at 0% 0%, ${p.accent[0]}66, transparent 60%), radial-gradient(120% 120% at 100% 100%, ${p.accent[1]}66, transparent 60%), rgb(var(--c-surface))`,
              }}
            >
              <div className="absolute inset-0 p-8 transition-transform duration-700 group-hover:scale-105">
                <ProjectVisual kind={p.visual} a={p.accent[0]} b={p.accent[1]} />
              </div>
            </div>
          )}
          <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1 font-mono text-[11px] font-bold text-white backdrop-blur">
            {p.no}
          </span>
          <span className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-cyan text-on transition duration-300 group-hover:rotate-45">
            {p.linkType === "GitHub" ? <GitHubIcon width={20} height={20} /> : <ArrowUpRight width={20} height={20} />}
          </span>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] md:text-[32px]">{p.title}</h3>
            <p className="mt-2 max-w-[52ch] text-[14.5px] leading-[1.65] text-muted">{p.desc}</p>
          </div>
          <span className="mt-1 shrink-0 rounded-full border border-line/25 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg/80">
            {p.filter[0]}
          </span>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technology stack">
          {p.tech.slice(0, 5).map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
        </ul>
      </a>
    </Reveal>
  );
}

export default function Projects() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">02 — Selected work</p>
            <h2 id="work-title" className="mt-4 font-display text-[44px] font-bold leading-[0.95] tracking-[-0.045em] sm:text-[64px] md:text-[88px]">
              Things I&apos;ve <span className="serif text-cyan">built.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-[1.7] text-muted">
            AI agents, RAG assistants, meeting intelligence, computer vision and full-stack apps — each with a live demo or the code.
          </p>
        </Reveal>

        <ul className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2">
          {FEATURED.map((p, i) => (
            <FeaturedCard key={p.id} p={p} i={i} />
          ))}
        </ul>

        {/* Archive */}
        <Reveal className="mt-28 flex items-baseline justify-between border-b border-line/15 pb-4">
          <h3 className="font-display text-[28px] font-semibold tracking-[-0.03em] md:text-[40px]">Archive</h3>
          <a
            href="https://github.com/Moiz-Rajput78?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted transition hover:text-cyan"
          >
            View all on GitHub ↗
          </a>
        </Reveal>
        <ul>
          {ARCHIVE.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 60}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${p.title} — ${linkLabel(p)}`}
                className="group grid grid-cols-[48px_1fr_auto] items-center gap-4 border-b border-line/15 py-5 transition-colors hover:bg-line/[0.03] md:grid-cols-[80px_1fr_220px_auto] md:gap-8 md:px-4 md:py-7"
              >
                <span className="font-mono text-[12px] text-dim">{p.no}</span>
                <span className="font-display text-[20px] font-semibold tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-2 md:text-[28px]">
                  {p.title}
                </span>
                <span className="hidden font-mono text-[11.5px] uppercase tracking-[0.12em] text-dim md:block">{p.category}</span>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-line/25 transition duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-cyan group-hover:text-on">
                  {p.linkType === "GitHub" ? <GitHubIcon width={16} height={16} /> : <ArrowUpRight width={16} height={16} />}
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
