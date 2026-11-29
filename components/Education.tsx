import { EDUCATION } from "./data";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

export default function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading id="education-title" index="05" eyebrow="Education" title="Learning" accent="timeline." />

        <ol className="relative mt-14 ml-3 border-l border-line/20 md:ml-[180px]">
          <span aria-hidden="true" className="absolute -left-px top-0 h-1/3 w-px bg-gradient-to-b from-cyan to-transparent" />
          {EDUCATION.map((e, i) => (
            <Reveal as="li" key={e.year} delay={i * 90} className="relative pb-10 pl-8 last:pb-0 md:pl-12">
              {/* node */}
              <span aria-hidden="true" className="absolute -left-[7px] top-6 grid h-[13px] w-[13px] place-items-center">
                {e.active && <span className="absolute inset-0 rounded-full bg-cyan" style={{ animation: "pulse-ring 2s ease-out infinite" }} />}
                <span className={`relative h-[13px] w-[13px] rounded-full border-2 ${e.active ? "border-cyan bg-cyan" : "border-line/40 bg-bg"}`} />
              </span>
              {/* year — sits left of the line on desktop */}
              <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] md:absolute md:-left-[180px] md:top-6 md:mb-0 md:w-[150px] md:text-right">
                <span className={e.active ? "text-cyan" : "text-dim"}>{e.year}</span>
              </div>

              <Tilt max={4} className={`glass rounded-2xl p-6 md:p-7 ${e.active ? "border-cyan/40" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[18px] font-bold md:text-[20px]">{e.title}</h3>
                    <p className="mt-1 font-mono text-[11.5px] tracking-wide text-muted">{e.place}</p>
                  </div>
                  {e.active && (
                    <span className="rounded-full bg-gradient-to-r from-cyan to-blue px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                      ● Studying
                    </span>
                  )}
                </div>
                <p className="mt-3 text-[13.5px] leading-[1.65] text-muted">{e.desc}</p>
              </Tilt>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
