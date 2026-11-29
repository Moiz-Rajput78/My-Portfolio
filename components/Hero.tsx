"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { PROFILE } from "./data";
import { GitHubIcon, LinkedInIcon, MailIcon } from "./ui/Icons";

/* ------------------------------------------------------------------ */
/* Pastel palette + "design tool" options                              */
/* ------------------------------------------------------------------ */

const PALETTE = ["#c3a3f5", "#f28cb1", "#e35f45", "#f7922f", "#6e8eef", "#5ec491", "#f1f1f4"];
const FONTS = [
  { css: "Parkinsans, system-ui, sans-serif", name: "Parkinsans" },
  { css: "'Geist Mono', monospace", name: "Geist Mono" },
  { css: "'Patrick Hand', cursive", name: "Patrick Hand" },
  { css: "Georgia, 'Times New Roman', serif", name: "Georgia" },
];
const WEIGHTS = [800, 600, 400, 300];
const OPACITIES = [1, 0.65, 0.35];
const SPACINGS = [-0.04, 0.03, 0.12];

type Glyph = { ch: string; color: string; font: number; weight: number; opacity: number };

const INITIAL: Glyph[] = [
  { ch: "m", color: PALETTE[0], font: 0, weight: 0, opacity: 0 },
  { ch: "o", color: PALETTE[1], font: 0, weight: 0, opacity: 0 },
  { ch: "i", color: PALETTE[2], font: 0, weight: 0, opacity: 0 },
  { ch: "z", color: PALETTE[3], font: 0, weight: 0, opacity: 0 },
  { ch: "_", color: PALETTE[4], font: 0, weight: 0, opacity: 0 },
];

/** Annotation pills: x as a fraction of the word width, row 0 = highest. Anchor = point on a glyph (fractions of its box). */
const NOTES = [
  { id: "experience", label: "experience", x: 0.47, row: 0, glyph: 2, fx: 0.5, fy: 0.22 },
  { id: "about", label: "about", x: 0.06, row: 1, glyph: 0, fx: 0.22, fy: 0.62 },
  { id: "skills", label: "skills", x: 0.83, row: 1, glyph: 3, fx: 0.55, fy: 0.5 },
  { id: "work", label: "work", x: 0.3, row: 2, glyph: 1, fx: 0.5, fy: 0.62 },
  { id: "contact", label: "contact", x: 1.02, row: 0, glyph: 4, fx: 0.5, fy: 0.78 },
] as const;

type Line = { d: string; ax: number; ay: number; px: number; py: number; id: string; label: string };

const TOOLS = [
  { id: "colour", label: "Colour", color: "#6e8eef" },
  { id: "type", label: "Type", color: "#c3a3f5" },
  { id: "spacing", label: "Spacing", color: "#e35f45" },
  { id: "weight", label: "Weight", color: "#f7922f" },
  { id: "opacity", label: "Opacity", color: "#5ec491" },
] as const;
type Tool = (typeof TOOLS)[number]["id"];

function ToolIcon({ id }: { id: Tool }) {
  const p = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (id === "colour")
    return (
      <svg {...p}>
        <path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-.9-.6-1.4-.6-2.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z" fill="currentColor" fillOpacity=".25" />
        <circle cx="7.5" cy="11" r="1.2" fill="currentColor" />
        <circle cx="10.5" cy="7.5" r="1.2" fill="currentColor" />
        <circle cx="15" cy="7.5" r="1.2" fill="currentColor" />
      </svg>
    );
  if (id === "type")
    return (
      <svg {...p}>
        <path d="M5 20 12 4l7 16M8 14h8" />
      </svg>
    );
  if (id === "spacing")
    return (
      <svg {...p}>
        <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />
      </svg>
    );
  if (id === "weight")
    return (
      <svg {...p}>
        <rect x="4" y="4" width="16" height="16" rx="3" strokeDasharray="2 3" />
        <path d="M9 16V8h3.5a2 2 0 0 1 0 4H9h4a2 2 0 0 1 0 4Z" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11Z" fill="currentColor" fillOpacity=".35" />
    </svg>
  );
}

export default function Hero() {
  const [glyphs, setGlyphs] = useState<Glyph[]>(INITIAL);
  const [spacing, setSpacing] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [lastProp, setLastProp] = useState<string | null>(null);
  const [hoverNote, setHoverNote] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [boxes, setBoxes] = useState<DOMRect[]>([]);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);

  /* --------------------- measure glyphs → draw connector lines --------------------- */
  const measure = useCallback(() => {
    const st = stageRef.current;
    const word = wordRef.current;
    if (!st || !word) return;
    const s = st.getBoundingClientRect();
    const w = word.getBoundingClientRect();
    const rel = (r: DOMRect) => new DOMRect(r.left - s.left, r.top - s.top, r.width, r.height);
    const gb = glyphRefs.current.map((el) => (el ? rel(el.getBoundingClientRect()) : new DOMRect()));
    setBoxes(gb);
    setStage({ w: s.width, h: s.height });
    const wordTop = w.top - s.top;
    const H = gb[0]?.height || 200;
    const rowY = [wordTop - H * 0.42, wordTop - H * 0.26, wordTop - H * 0.1];
    const next: Line[] = NOTES.map((n) => {
      const g = gb[n.glyph];
      const ax = g.left + g.width * n.fx;
      const ay = g.top + g.height * n.fy;
      const px = w.left - s.left + w.width * n.x;
      const py = rowY[n.row];
      const r = 10;
      let d: string;
      if (Math.abs(ax - px) < 24) d = `M${px},${py + 12} L${px},${ay}`;
      else {
        const dir = ax > px ? 1 : -1;
        const sx = px + dir * (n.label.length * 4.6 + 16); // start at the pill edge
        d = `M${sx},${py} L${ax - dir * r},${py} Q${ax},${py} ${ax},${py + r} L${ax},${ay}`;
      }
      return { d, ax, ay, px, py, id: n.id, label: n.label };
    });
    setLines(next);
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, glyphs, spacing]);

  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => ro.disconnect();
  }, [measure]);

  // Esc / click elsewhere deselects
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ----------------------------------- tools ----------------------------------- */
  const apply = (tool: Tool) => {
    const targets = selected === null ? glyphs.map((_, i) => i) : [selected];
    if (tool === "spacing") {
      const n = (spacing + 1) % SPACINGS.length;
      setSpacing(n);
      setLastProp(`letter-spacing: ${SPACINGS[n]}em;`);
      return;
    }
    setGlyphs((gs) =>
      gs.map((g, i) => {
        if (!targets.includes(i)) return g;
        if (tool === "colour") return { ...g, color: PALETTE[(PALETTE.indexOf(g.color) + 1) % PALETTE.length] };
        if (tool === "type") return { ...g, font: (g.font + 1) % FONTS.length };
        if (tool === "weight") return { ...g, weight: (g.weight + 1) % WEIGHTS.length };
        return { ...g, opacity: (g.opacity + 1) % OPACITIES.length };
      })
    );
    const ref = glyphs[targets[0]];
    if (tool === "colour") setLastProp(`fill: ${PALETTE[(PALETTE.indexOf(ref.color) + 1) % PALETTE.length]};`);
    if (tool === "type") setLastProp(`font-family: ${FONTS[(ref.font + 1) % FONTS.length].name};`);
    if (tool === "weight") setLastProp(`font-weight: ${WEIGHTS[(ref.weight + 1) % WEIGHTS.length]};`);
    if (tool === "opacity") setLastProp(`opacity: ${OPACITIES[(ref.opacity + 1) % OPACITIES.length]};`);
  };

  const reset = () => {
    setGlyphs(INITIAL);
    setSpacing(0);
    setSelected(null);
    setLastProp(null);
  };

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const sel = selected !== null ? boxes[selected] : null;
  const activeGlyph = hoverNote ? NOTES.find((n) => n.id === hoverNote)?.glyph : undefined;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 pb-16 pt-[110px]">
      <p className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-dim">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green" /> available for opportunities · 2026
      </p>

      {/* Wordmark stage */}
      <div ref={stageRef} className="relative w-full max-w-5xl select-none pt-[90px] sm:pt-[120px] lg:pt-[150px]" onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
        <h1 id="hero-title" className="sr-only">
          Abdul Moiz — {PROFILE.title}
        </h1>

        {/* connector lines + anchor dots (desktop) */}
        <svg className="pointer-events-none absolute inset-0 z-[5] hidden h-full w-full overflow-visible lg:block" width={stage.w} height={stage.h} aria-hidden="true">
          {lines.map((l) => (
            <g key={l.id} opacity={hoverNote && hoverNote !== l.id ? 0.25 : 1} style={{ transition: "opacity .25s" }}>
              <path d={l.d} fill="none" stroke="rgb(var(--c-fg) / 0.75)" strokeWidth="1.4" />
              <circle cx={l.ax} cy={l.ay} r="5.5" fill="rgb(var(--c-fg) / 0.9)" stroke="rgb(var(--c-bg) / 0.4)" />
            </g>
          ))}
        </svg>

        {/* annotation pills (desktop) */}
        {lines.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => go(l.id)}
            onMouseEnter={() => setHoverNote(l.id)}
            onMouseLeave={() => setHoverNote(null)}
            onFocus={() => setHoverNote(l.id)}
            onBlur={() => setHoverNote(null)}
            className="pill absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:inline-flex"
            style={{ left: l.px, top: l.py }}
          >
            {l.label}
          </button>
        ))}

        {/* the word */}
        <div
          ref={wordRef}
          aria-hidden="true"
          className="relative mx-auto flex w-fit items-end justify-center leading-[0.82]"
          style={{ fontSize: "clamp(108px, 22vw, 300px)", letterSpacing: `${SPACINGS[spacing]}em` }}
        >
          {glyphs.map((g, i) => {
            const isCursor = g.ch === "_";
            const style: CSSProperties = {
              color: g.color,
              fontFamily: FONTS[g.font].css,
              fontWeight: WEIGHTS[g.weight],
              opacity: activeGlyph !== undefined && activeGlyph !== i ? 0.35 : OPACITIES[g.opacity],
            };
            return (
              <span
                key={i}
                ref={(el) => {
                  glyphRefs.current[i] = el;
                }}
                onClick={() => setSelected(selected === i ? null : i)}
                className={`relative inline-block cursor-pointer transition-[transform,opacity,color] duration-300 hover:-translate-y-2 ${isCursor ? "animate-[blink_1.1s_steps(1)_infinite]" : ""}`}
                style={style}
              >
                {isCursor ? <span className="inline-block h-[0.13em] w-[0.42em] translate-y-[-0.02em] rounded-[0.05em] align-baseline" style={{ background: g.color }} /> : g.ch}
              </span>
            );
          })}

          {/* selection box with handles + property label */}
          {sel && wordRef.current && stageRef.current && (
            <span
              className="pointer-events-none absolute border border-dashed border-cyan"
              style={{
                left: sel.left - (wordRef.current.getBoundingClientRect().left - stageRef.current.getBoundingClientRect().left) - 6,
                top: sel.top - (wordRef.current.getBoundingClientRect().top - stageRef.current.getBoundingClientRect().top) - 6,
                width: sel.width + 12,
                height: sel.height + 12,
              }}
            >
              {[
                ["-left-1 -top-1"],
                ["-right-1 -top-1"],
                ["-left-1 -bottom-1"],
                ["-right-1 -bottom-1"],
              ].map(([c]) => (
                <span key={c} className={`absolute h-2 w-2 border border-cyan bg-bg ${c}`} />
              ))}
              <span className="absolute -top-7 left-0 whitespace-nowrap font-mono text-[12px] font-medium tracking-normal text-muted" style={{ lineHeight: 1 }}>
                {lastProp ?? `fill: ${glyphs[selected!].color};`}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* tagline */}
      <p className="mt-10 max-w-[680px] text-center text-[17px] leading-[1.65] text-fg/85 sm:text-[20px]">
        <span className="text-fg">Abdul Moiz</span> — AI automation &amp; full-stack developer. I build AI agents, automate workflows and ship modern web
        apps that solve real problems.
      </p>

      {/* mobile buttons (annotations are desktop-only) */}
      <div className="mt-7 flex flex-wrap justify-center gap-3 lg:hidden">
        <a href="#work" className="rounded-full bg-cyan px-6 py-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-[#121213]">
          work
        </a>
        <a href="#about" className="rounded-full bg-violet px-6 py-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-[#121213]">
          about
        </a>
        <a href="#contact" className="rounded-full bg-blue px-6 py-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-[#121213]">
          contact
        </a>
      </div>

      {/* design tool dock */}
      <div className="mt-8 flex flex-col items-center gap-2">
        <div role="toolbar" aria-label="Play with the wordmark" className="glass flex items-center gap-1 rounded-full p-1.5">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => apply(t.id)}
              title={`${t.label}${selected === null ? " (all letters)" : ""}`}
              aria-label={t.label}
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-line/10"
              style={{ color: t.color }}
            >
              <ToolIcon id={t.id} />
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-line/15" />
          <button type="button" onClick={reset} aria-label="Reset" title="Reset" className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-line/10 hover:text-fg">
            ↺
          </button>
        </div>
        <p className="hand text-[16px] text-dim">{selected === null ? "tip: click a letter, then use the tools ↑" : "editing one letter · Esc to deselect"}</p>
      </div>

      <div className="mt-8 flex items-center gap-2">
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
    </section>
  );
}
