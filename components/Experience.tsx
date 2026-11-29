import { TIMELINE, type TimelineEntry } from "./data";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

function EntryIcon({ kind }: { kind: TimelineEntry["kind"] }) {
  return kind === "work" ? (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18M12 11.5v2" />
    </svg>
  ) : (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
    </svg>
  );
}

function Card({ e }: { e: TimelineEntry }) {
  return (
    <Tilt max={4} className="rounded-2xl">
      <article className="relative rounded-2xl border border-line/15 bg-surface p-6 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.6)]" style={{ borderTop: `3px solid ${e.color}` }}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: e.color }}>
            {e.kind === "work" ? "Work" : "Education"}
          </span>
          {e.current && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-widest text-emerald-500">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Current
            </span>
          )}
        </div>
        <h3 className="mt-2 font-display text-[20px] font-bold leading-snug text-fg md:text-[22px]">{e.title}</h3>
        <p className="mt-1 text-[14px] font-semibold text-muted">{e.place}</p>
        <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-dim">
          {e.points.map((p) => (
            <li key={p} className="pl-1 text-[13.5px] leading-[1.6] tracking-wide text-fg/85">
              {p}
            </li>
          ))}
        </ul>
      </article>
    </Tilt>
  );
}

export default function Experience() {
  const firstEducation = TIMELINE.findIndex((e) => e.kind === "education");

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          id="experience-title"
          index="02"
          eyebrow="what I have done so far"
          title="experience &"
          accent="education."
          intro="I currently work at a software house across AI automation, web development and customer support — while studying Computer Science."
        />

        <ol className="relative mt-16">
          {/* centre line */}
          <span aria-hidden="true" className="absolute bottom-0 left-[27px] top-0 w-[3px] rounded-full bg-gradient-to-b from-cyan via-violet to-blue/20 md:left-1/2 md:-translate-x-1/2" />

          {TIMELINE.map((e, i) => {
            const right = i % 2 === 1;
            return (
              <li
                key={e.title}
                id={i === firstEducation ? "education" : undefined}
                className="relative grid gap-4 pb-12 pl-[76px] last:pb-0 md:grid-cols-2 md:gap-16 md:pl-0"
              >
                {/* icon on the line */}
                <span
                  className="absolute left-0 top-2 z-10 grid h-[57px] w-[57px] place-items-center rounded-full border-4 border-bg md:left-1/2 md:-translate-x-1/2"
                  style={{ background: `linear-gradient(135deg, ${e.color}, #1d1836)`, boxShadow: `0 0 30px -6px ${e.color}` }}
                >
                  <EntryIcon kind={e.kind} />
                </span>

                {/* date */}
                <Reveal
                  from={right ? "left" : "right"}
                  className={`font-mono text-[12px] uppercase tracking-[0.18em] text-dim md:pt-6 ${right ? "md:order-1 md:text-right" : "md:order-2"}`}
                >
                  {e.date}
                </Reveal>

                {/* card */}
                <Reveal from={right ? "right" : "left"} delay={100} className={right ? "md:order-2" : "md:order-1"}>
                  <Card e={e} />
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
