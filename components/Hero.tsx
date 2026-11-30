"use client";

import { useEffect, useState } from "react";
import { HERO_WORDS, PROFILE } from "./data";
import RoomStage from "./RoomStage";
import { ArrowUpRight, GitHubIcon, LinkedInIcon, MailIcon } from "./ui/Icons";

/** Cycles through HERO_WORDS; stays on the first word when the user prefers reduced motion. */
function RotatingWord() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % HERO_WORDS.length), 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span key={i} className="word-in serif inline-block text-cyan leading-[0.8]">
      {HERO_WORDS[i]}
    </span>
  );
}

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative px-4 pb-16 pt-[120px] md:px-8 md:pb-24 md:pt-[150px]">
      <div className="mx-auto max-w-7xl">
        <p className="inline-flex items-center gap-2 font-mono text-[11.5px] font-medium uppercase tracking-[0.18em] text-dim">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green" /> Available for work · {PROFILE.location}
        </p>

        <h1
          id="hero-title"
          className="mt-6 font-display text-[clamp(52px,12.5vw,190px)] font-bold leading-[0.88] tracking-[-0.045em]"
        >
          <span className="sr-only">Abdul Moiz — {PROFILE.title}. </span>
          <span className="line-mask" aria-hidden="true">
            <span style={{ ["--d" as string]: "0ms" }}>Hi, I&apos;m Moiz.</span>
          </span>
          <span className="line-mask" aria-hidden="true">
            <span style={{ ["--d" as string]: "110ms" }} className="text-fg/35">
              I build
            </span>
          </span>
          <span className="line-mask" aria-hidden="true">
            <span style={{ ["--d" as string]: "220ms" }}>
              <RotatingWord />
              <span className="text-cyan">.</span>
            </span>
          </span>
        </h1>

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1.2fr_1fr] md:items-end">
          <p className="max-w-[640px] text-[18px] leading-[1.6] text-muted md:text-[22px]">
            <span className="text-fg">AI automation &amp; full-stack developer.</span> I ship AI agents, automate workflows and build modern web apps that
            solve real problems.
          </p>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <a href="#work" className="btn-primary">
              See my work <ArrowUpRight />
            </a>
            <a href={`mailto:${PROFILE.email}`} className="btn-ghost">
              Email me
            </a>
            <span className="mx-1 hidden h-6 w-px bg-line/20 sm:block" />
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="GitHub profile">
              <GitHubIcon />
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="LinkedIn profile">
              <LinkedInIcon />
            </a>
            <a href={`mailto:${PROFILE.email}`} className="icon-btn" aria-label={`Email ${PROFILE.email}`}>
              <MailIcon />
            </a>
          </div>
        </div>

        <div className="mt-14 md:mt-20">
          <RoomStage />
        </div>
      </div>
    </section>
  );
}
