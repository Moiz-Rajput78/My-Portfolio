"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AREAS, HERO_STATS, PROFILE, type AreaKey } from "./data";
import HeroFallback from "./HeroFallback";
import { AreaIcon, ArrowRight, GitHubIcon, LinkedInIcon, MailIcon } from "./ui/Icons";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

/** Decide whether this device should get the WebGL scene. */
function supports3D() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerWidth < 768) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) <= 2) return false;
  if ((nav.deviceMemory ?? 8) <= 2) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function selectArea(k: AreaKey) {
  window.dispatchEvent(new CustomEvent<AreaKey>("moiz:area", { detail: k }));
  document.getElementById("experience")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function Hero() {
  const [mode, setMode] = useState<"fallback" | "3d">("fallback");
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<AreaKey | null>(null);
  const [inView, setInView] = useState(true);
  const [isLight, setIsLight] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // Capability check (client only) + re-check when crossing the tablet breakpoint.
  useEffect(() => {
    const evaluate = () => setMode(supports3D() ? "3d" : "fallback");
    evaluate();
    const mq = window.matchMedia("(min-width: 768px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", evaluate);
    rm.addEventListener("change", evaluate);
    return () => {
      mq.removeEventListener("change", evaluate);
      rm.removeEventListener("change", evaluate);
    };
  }, []);

  // Pause the render loop when the hero is off-screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Follow the theme toggle.
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setIsLight(root.getAttribute("data-theme") === "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const fallBack = useCallback(() => {
    setMode("fallback");
    setReady(false);
  }, []);
  const onReady = useCallback(() => setReady(true), []);
  const show3D = mode === "3d";

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pt-[96px] md:pt-[110px]">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 pb-16 md:px-8 lg:min-h-[calc(100svh-110px)] lg:grid-cols-[1fr_1.08fr] lg:gap-4">
        {/* Copy */}
        <div className="relative z-10">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-line/20 bg-surface/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted backdrop-blur sm:text-[11px]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Available for opportunities • 2026
          </div>

          <h1 id="hero-title" className="mt-6 font-display text-[44px] font-bold leading-[0.98] tracking-[-0.04em] sm:text-[58px] lg:text-[72px]">
            Hi, I&apos;m <span className="text-grad">Abdul Moiz.</span>
          </h1>

          <p className="caret mt-5 font-mono text-[13px] uppercase tracking-[0.14em] text-cyan sm:text-[15px]">{PROFILE.title}</p>

          <p className="mt-5 max-w-[560px] text-[15px] leading-[1.75] text-muted sm:text-[17px]">{PROFILE.tagline}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn-primary">
              Explore My Work <ArrowRight />
            </a>
            <a href="#contact" className="btn-ghost">
              Contact Me
            </a>
            <div className="ml-1 flex items-center gap-2">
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

          <dl className="mt-10 grid max-w-[480px] grid-cols-3 gap-3 border-t border-line/15 pt-7">
            {HERO_STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-[24px] font-bold leading-none sm:text-[30px]">{s.value}</dd>
                <dd className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-dim" aria-hidden="true">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 3D digital workspace */}
        <div className="relative">
          <div ref={stageRef} className="relative mx-auto aspect-square w-full max-w-[620px] lg:max-w-none">
            <div
              className={`absolute inset-0 grid place-items-center transition-opacity duration-700 ${show3D && ready ? "pointer-events-none opacity-0" : "opacity-100"}`}
              aria-hidden={show3D && ready ? true : undefined}
            >
              <HeroFallback active={active} onHover={setActive} onSelect={selectArea} />
            </div>

            {show3D && (
              <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
                <SceneBoundary onError={fallBack}>
                  <HeroScene
                    active={active}
                    isLight={isLight}
                    running={inView}
                    onHover={setActive}
                    onSelect={selectArea}
                    onReady={onReady}
                    onLost={fallBack}
                  />
                </SceneBoundary>
              </div>
            )}

            {show3D && !ready && (
              <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.2em] text-dim" role="status">
                Loading 3D workspace…
              </div>
            )}
          </div>

          {/* Accessible legend — keyboard/touch control for the 3D clusters */}
          <ul className="relative z-10 mx-auto -mt-2 flex max-w-[620px] flex-wrap justify-center gap-2">
            {AREAS.map((a) => (
              <li key={a.key}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(a.key)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(a.key)}
                  onBlur={() => setActive(null)}
                  onClick={() => selectArea(a.key)}
                  className={`glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-medium transition duration-300 ${
                    active === a.key ? "text-fg" : "text-muted"
                  }`}
                  style={active === a.key ? { borderColor: a.color, boxShadow: `0 0 24px -6px ${a.color}` } : undefined}
                >
                  <span style={{ color: a.color }}>
                    <AreaIcon area={a.key} width={15} height={15} />
                  </span>
                  {a.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-dim transition hover:text-fg lg:flex"
      >
        Scroll
        <span className="relative h-9 w-[1px] overflow-hidden bg-line/20">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-cyan" style={{ animation: "drip 1.8s ease-in-out infinite" }} />
        </span>
      </a>
    </section>
  );
}
