import Image from "next/image";
import { ABOUT_HIGHLIGHTS, PROFILE } from "./data";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 md:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20">
        {/* Floating digital profile card */}
        <Reveal className="order-2 lg:order-1">
          <Tilt max={7} className="glass mx-auto w-full max-w-[420px] rounded-[28px] p-5 shadow-[0_30px_80px_-30px_rgb(var(--c-blue)/0.45)]">
            <div className="depth relative overflow-hidden rounded-[20px]">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan/30 via-blue/20 to-violet/30" />
              <Image
                src={PROFILE.photo}
                alt="Portrait of Abdul Moiz"
                width={730}
                height={812}
                sizes="(max-width: 640px) 90vw, 400px"
                className="relative aspect-[4/4.2] w-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg/90 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="font-display text-[22px] font-bold leading-tight text-white">{PROFILE.name}</div>
                <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-cyan">{PROFILE.title}</div>
              </div>
              <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 font-mono text-[10px] text-white backdrop-blur">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Online
              </span>
            </div>

            <div className="depth-sm mt-4 rounded-2xl border border-line/15 bg-bg/40 p-4 font-mono text-[11.5px] leading-[1.75]">
              <div className="text-dim"># building things that solve real problems</div>
              <div>
                <span className="text-violet">class</span> <span className="font-semibold">Developer</span>:
              </div>
              <div className="pl-4">
                self.stack = [<span className="text-cyan">&apos;Python&apos;, &apos;Flask&apos;, &apos;TypeScript&apos;</span>]
              </div>
              <div className="pl-4">
                <span className="text-blue">def</span> build(self, idea): <span className="text-violet">return</span> self.ship(idea)
              </div>
            </div>

            <div className="depth-sm mt-4 flex flex-wrap gap-2">
              <span className="chip">Based in {PROFILE.location}</span>
              <span className="chip">Working at a software house</span>
              <span className="chip">BSCS — currently studying</span>
            </div>

            {/* floating badges (carried over from the original hero) */}
            <span className="depth float-y absolute -right-3 top-10 hidden rounded-full border border-line/20 bg-fg px-3 py-1.5 text-[11px] font-bold text-bg shadow-xl sm:inline-flex">
              PY · Python Expert
            </span>
            <span
              className="depth float-y absolute -left-4 top-[42%] hidden items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-blue px-3 py-1.5 text-[11px] font-bold text-white shadow-xl sm:inline-flex"
              style={{ animationDelay: "-2s" }}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> AI Integration Live
            </span>
            <span
              className="depth float-y absolute -right-4 bottom-[34%] hidden rounded-full border border-violet/40 bg-violet/20 px-3 py-1.5 text-[10.5px] font-bold text-fg backdrop-blur sm:inline-flex"
              style={{ animationDelay: "-4s" }}
            >
              TS • Next.js • RAG
            </span>
          </Tilt>
        </Reveal>

        {/* Story */}
        <div className="order-1 lg:order-2">
          <SectionHeading id="about-title" index="01" eyebrow="About Me" title="Building things that" accent="solve real problems." />
          <Reveal delay={100}>
            <p className="mt-6 text-[15.5px] leading-[1.85] text-muted">
              I&apos;m <strong className="font-semibold text-fg">Abdul Moiz</strong> — an AI Automation &amp; Full-Stack developer based
              in Pakistan. I love turning ideas into clean, usable products. From Flask apps and Next.js dashboards to RAG assistants,
              AI agents and vision models, I focus on practical tools that people actually use.
            </p>
            <p className="mt-4 text-[15.5px] leading-[1.85] text-muted">
              I currently work at a software house, where my work spans{" "}
              <span className="text-fg">AI automations</span>, <span className="text-fg">web development</span> and{" "}
              <span className="text-fg">customer support</span> — so I see problems from both sides: building the system, and helping
              the people who use it.
            </p>
            <p className="mt-4 text-[15.5px] leading-[1.85] text-muted">
              My approach is simple: clean code, clear UI, and shipping fast. I work across backend, frontend and AI — Python,
              TypeScript, Prisma, Tailwind, PyTorch and LLMs — to build modern apps that feel fast and thoughtful.
            </p>
          </Reveal>

          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {ABOUT_HIGHLIGHTS.map((h, i) => (
              <Reveal as="li" key={h.k} delay={i * 70} className={i === ABOUT_HIGHLIGHTS.length - 1 ? "sm:col-span-2" : ""}>
                <div className="glass group h-full rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan/40">
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan/20 to-violet/20 font-mono text-[11px] text-cyan">
                      {h.k}
                    </span>
                    <span className="font-display text-[16px] font-semibold">{h.t}</span>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-[1.6] text-muted">{h.d}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
