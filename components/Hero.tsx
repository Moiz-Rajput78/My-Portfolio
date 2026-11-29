"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { PROFILE } from "./data";
import { ArrowRight, GitHubIcon, LinkedInIcon, MailIcon } from "./ui/Icons";
import { SceneBoundary, supports3D, useInView, useIsLight } from "./ui/three-utils";

const WorkstationCanvas = dynamic(() => import("./three/Workstation"), { ssr: false });

export default function Hero() {
  const [mode, setMode] = useState<"poster" | "3d">("poster");
  const [compact, setCompact] = useState(false);
  const [ready, setReady] = useState(false);
  const [stageRef, inView] = useInView<HTMLDivElement>("0px");
  const isLight = useIsLight();
  const [zoomed, setZoomed] = useState(false);
  const [power, setPower] = useState(true);

  useEffect(() => {
    const evaluate = () => {
      setMode(supports3D() ? "3d" : "poster");
      setCompact(window.innerWidth < 1024);
    };
    evaluate();
    const mq = window.matchMedia("(min-width: 768px)");
    const mq2 = window.matchMedia("(min-width: 1024px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    [mq, mq2, rm].forEach((m) => m.addEventListener("change", evaluate));
    return () => [mq, mq2, rm].forEach((m) => m.removeEventListener("change", evaluate));
  }, []);

  // Leaving the hero while using the computer exits it.
  useEffect(() => {
    if (!inView && zoomed) setZoomed(false);
  }, [inView, zoomed]);

  const fallBack = useCallback(() => {
    setMode("poster");
    setReady(false);
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative mx-auto flex min-h-[100svh] w-full flex-col overflow-hidden md:h-[100svh] md:min-h-[720px]">
      {/* Intro copy */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-7xl gap-5 px-4 pt-[104px] transition-opacity duration-500 sm:px-8 md:pt-[120px] ${zoomed ? "pointer-events-none opacity-0" : ""}`}
        aria-hidden={zoomed || undefined}
      >
        <div className="mt-3 flex flex-col items-center">
          <span className="h-5 w-5 rounded-full bg-gradient-to-br from-cyan to-violet shadow-[0_0_20px_rgb(var(--c-cyan)/0.8)]" />
          <span className="h-44 w-1 bg-gradient-to-b from-violet via-blue to-transparent sm:h-72" />
        </div>

        <div className="pointer-events-none">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan sm:text-[12px]">
            <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400 align-middle" />
            Available for opportunities • 2026
          </p>
          <h1 id="hero-title" className="mt-3 font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] sm:text-[60px] lg:text-[76px]">
            Hi, I&apos;m <span className="text-grad">Abdul Moiz</span>
          </h1>
          <p className="caret mt-3 font-mono text-[13px] uppercase tracking-[0.12em] text-fg/90 sm:text-[16px]">{PROFILE.title}</p>
          <p className="mt-4 max-w-[560px] text-[15px] leading-[1.7] text-muted sm:text-[17px]">
            I build AI agents, automate business workflows <br className="hidden sm:block" />
            and develop modern full-stack web applications.
          </p>

          <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn-primary">
              Explore My Work <ArrowRight />
            </a>
            <a href="#contact" className="btn-ghost">
              Contact Me
            </a>
            <div className="flex items-center gap-2">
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

        </div>
      </div>

      {/* 3D workstation (fills the section like the reference design) */}
      <div ref={stageRef} className="relative h-[340px] w-full sm:h-[440px] md:absolute md:inset-0 md:h-auto">
        {mode === "poster" && (
          <div className="absolute inset-0 flex items-end justify-center md:items-center md:justify-end md:pr-[4vw] md:pt-[18vh]">
            <Image
              src="/images/hero-workstation.webp"
              alt="3D workstation showing an AI automation dashboard, with AI and customer-support holograms"
              width={1200}
              height={800}
              priority
              className="h-full w-auto max-w-full object-contain md:h-[80%]"
            />
          </div>
        )}
        {mode === "3d" && (
          <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-90"}`}>
            <SceneBoundary onError={fallBack}>
              <WorkstationCanvas
                compact={compact}
                isLight={isLight}
                running={inView}
                zoomed={zoomed}
                power={power}
                onZoom={setZoomed}
                onPower={setPower}
                onReady={onReady}
                onLost={fallBack}
              />
            </SceneBoundary>
          </div>
        )}
        {mode === "3d" && ready && !zoomed && (
          <div className="absolute bottom-24 right-6 z-10 hidden flex-col items-end gap-2 md:flex">
            <p className="pointer-events-none rounded-full border border-line/15 bg-bg/60 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted backdrop-blur">
              🖱 Click the monitor to use my PC · ⟲ drag to rotate
            </p>
            <button
              type="button"
              onClick={() => setPower((p) => !p)}
              className="inline-flex items-center gap-2 rounded-full border border-line/20 bg-bg/60 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted backdrop-blur transition hover:border-cyan/50 hover:text-fg"
              aria-pressed={power}
            >
              <span className={`h-2 w-2 rounded-full ${power ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-rose-500"}`} />
              ⏻ Power {power ? "on" : "off"} — or click the PC
            </button>
          </div>
        )}
        {mode === "3d" && zoomed && (
          <div className="absolute inset-x-0 top-[84px] z-20 flex flex-wrap items-center justify-center gap-3 px-4">
            <button type="button" onClick={() => setZoomed(false)} className="btn-ghost h-10 px-4 text-[13px]">
              ← Exit computer <kbd className="ml-1 rounded border border-line/30 px-1.5 font-mono text-[10px] text-dim">Esc</kbd>
            </button>
            <p className="rounded-full border border-line/15 bg-bg/70 px-3 py-2 font-mono text-[11px] text-muted backdrop-blur">
              Click the apps on the screen · type to use the terminal
            </p>
          </div>
        )}
      </div>

      {/* scroll indicator */}
      <div className={`relative z-10 mt-auto flex w-full justify-center pb-8 transition-opacity md:absolute md:bottom-8 md:pb-0 ${zoomed ? "pointer-events-none opacity-0" : ""}`}>
        <a href="#about" aria-label="Scroll to About section" className="grid h-[64px] w-[35px] place-items-start justify-center rounded-3xl border-4 border-muted/60 p-2">
          <span className="block h-3 w-3 rounded-full bg-muted" style={{ animation: "scroll-dot 1.5s ease-in-out infinite" }} />
        </a>
      </div>
    </section>
  );
}
