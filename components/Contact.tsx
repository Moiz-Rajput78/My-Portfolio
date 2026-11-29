"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { NAV_LINKS, PROFILE } from "./data";
import { ArrowUpRight, CheckIcon, CopyIcon, GitHubIcon, LinkedInIcon, MailIcon } from "./ui/Icons";
import Reveal from "./ui/Reveal";
import Tilt from "./ui/Tilt";

type Card = { label: string; value: string; href: string; icon: ReactNode; color: string; external: boolean };

const CARDS: Card[] = [
  { label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}`, icon: <MailIcon width={20} height={20} />, color: "#22d3ee", external: false },
  { label: "GitHub", value: "Moiz-Rajput78", href: PROFILE.github, icon: <GitHubIcon width={20} height={20} />, color: "#3b82f6", external: true },
  { label: "LinkedIn", value: "moiz-rajput", href: PROFILE.linkedin, icon: <LinkedInIcon width={20} height={20} />, color: "#a855f7", external: true },
];

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative pt-24 md:pt-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[32px] p-6 sm:p-10 md:p-14">
            <div className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-blue/25 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-40 -left-20 h-[380px] w-[380px] rounded-full bg-violet/20 blur-[100px]" />

            <div className="relative grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] text-dim">06</span>
                  <span className="h-px w-10 bg-gradient-to-r from-cyan to-transparent" />
                  <span className="eyebrow">Get In Touch — 2026</span>
                </div>
                <h2 id="contact-title" className="mt-5 font-display text-[40px] font-bold leading-[0.98] tracking-[-0.04em] sm:text-[56px] md:text-[68px]">
                  Have a project <br className="hidden sm:block" />
                  <span className="text-grad">in mind?</span>
                </h2>
                <p className="mt-5 max-w-md text-[15.5px] leading-[1.75] text-muted">
                  Let&apos;s build something great together — AI automations, full-stack web apps, or support workflows that
                  actually scale.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a href={`mailto:${PROFILE.email}`} className="btn-primary max-w-full">
                    <MailIcon /> <span className="truncate">{PROFILE.email}</span>
                  </a>
                  <button type="button" onClick={copyEmail} className="btn-ghost h-12 px-4" aria-live="polite">
                    {copied ? <CheckIcon /> : <CopyIcon />}
                    {copied ? "Copied!" : "Copy email"}
                  </button>
                </div>
              </div>

              <ul className="grid gap-4">
                {CARDS.map((c, i) => (
                  <Reveal as="li" key={c.label} delay={i * 90}>
                    <Tilt max={6} className="rounded-2xl">
                      <a
                        href={c.href}
                        {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group flex items-center gap-4 rounded-2xl border border-line/15 bg-bg/50 p-4 transition duration-300 hover:-translate-y-0.5 sm:p-5"
                       
                      >
                        <span
                          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl transition duration-300 group-hover:scale-110"
                          style={{ background: `${c.color}1f`, color: c.color, boxShadow: `0 0 30px -10px ${c.color}` }}
                        >
                          {c.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-dim">{c.label}</span>
                          <span className="mt-0.5 block truncate text-[15px] font-medium">{c.value}</span>
                        </span>
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line/20 text-muted transition duration-300 group-hover:rotate-45 group-hover:border-cyan group-hover:text-cyan">
                          <ArrowUpRight />
                        </span>
                      </a>
                    </Tilt>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>

      <footer className="mx-auto mt-16 max-w-7xl border-t border-line/10 px-4 py-10 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5 font-display text-[16px] font-bold">
              <Image src={PROFILE.logo} alt="" width={32} height={32} className="h-8 w-8 rounded-[8px] object-cover" />
              &lt;Moiz/&gt;
            </div>
            <p className="mt-2 text-[12px] text-dim">AI Automation &amp; Full-Stack Developer • 2026</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted">
            {NAV_LINKS.map((l) => (
              <a key={l.id} href={`#${l.id}`} className="transition hover:text-fg">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex gap-2">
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
        <p className="mt-8 text-[11.5px] text-dim">© 2026 {PROFILE.brand} • Built with Next.js, Three.js &amp; Tailwind</p>
      </footer>
    </section>
  );
}
