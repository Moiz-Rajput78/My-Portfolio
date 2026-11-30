import { TIMELINE } from "./data";
import Reveal from "./ui/Reveal";

export default function Experience() {
  const work = TIMELINE.filter((e) => e.kind === "work");
  const education = TIMELINE.filter((e) => e.kind === "education");

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <p className="eyebrow">03 — Experience</p>
          <h2 id="experience-title" className="mt-4 font-display text-[44px] font-bold leading-[0.95] tracking-[-0.045em] sm:text-[64px] md:text-[88px]">
            Where I&apos;ve <span className="serif text-cyan">worked.</span>
          </h2>
        </Reveal>

        {/* Work */}
        <ul className="mt-14 border-t border-line/15">
          {work.map((e) => (
            <Reveal as="li" key={`${e.place}-${e.title}`}>
              <article className="grid gap-6 border-b border-line/15 py-10 md:grid-cols-[220px_1fr] md:gap-12 md:py-14">
                <div>
                  <p className="font-display text-[28px] font-semibold tracking-[-0.03em] md:text-[36px]">{e.place}</p>
                  <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.16em] text-dim">{e.date}</p>
                  {e.location && <p className="mt-1 text-[13.5px] text-muted">{e.location}</p>}
                  {e.current && (
                    <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-cyan px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-on">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-on" /> Current
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-display text-[22px] font-semibold leading-snug tracking-[-0.02em] md:text-[30px]">{e.title}</h3>
                  <ul className="mt-5 space-y-3">
                    {e.points.map((p) => (
                      <li key={p} className="flex gap-3 text-[15.5px] leading-[1.65] text-muted">
                        <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>

        {/* Education */}
        <Reveal className="mt-20">
          <p id="education" className="eyebrow">
            Education
          </p>
        </Reveal>
        <ul className="mt-6 border-t border-line/15">
          {education.map((e, i) => (
            <Reveal as="li" key={e.title} delay={i * 70}>
              <div className="grid gap-1 border-b border-line/15 py-6 md:grid-cols-[220px_1fr_auto] md:items-baseline md:gap-12 md:py-8">
                <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-dim">{e.date}</span>
                <div>
                  <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em] md:text-[26px]">{e.title}</h3>
                  <p className="mt-1 text-[14.5px] text-muted">{e.place}</p>
                </div>
                {e.current && <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-cyan">In progress</span>}
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
