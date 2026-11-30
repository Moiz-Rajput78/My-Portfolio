import Image from "next/image";
import { PROFILE, SERVICES, SKILL_GROUPS } from "./data";
import Reveal from "./ui/Reveal";

const STATS = [
  { value: "8+", label: "Projects shipped", tone: "bg-cyan text-on" },
  { value: "95.3%", label: "mAP@50 · vision model", tone: "bg-violet text-on" },
  { value: "BSCS", label: "CS · CAS University", tone: "bg-blue text-on" },
  { value: "∞", label: "Bugs squashed", tone: "bg-surface text-fg border border-line/15" },
] as const;

const SKILLS = SKILL_GROUPS.flatMap((g) => g.items.map((i) => i.name));

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <p className="eyebrow">01 — About</p>
          <h2 id="about-title" className="mt-4 font-display text-[44px] font-bold leading-[0.95] tracking-[-0.045em] sm:text-[64px] md:text-[88px]">
            Nice to meet you<span className="serif text-cyan">, truly.</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
          <Reveal from="left">
            <div className="relative mx-auto w-full max-w-[380px]">
              <div className="wiggle absolute -right-3 -top-4 z-10 rounded-full bg-cyan px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-on">
                Hi there ✦
              </div>
              <div className="overflow-hidden rounded-[2rem] border border-line/15 bg-surface">
                <Image
                  src={PROFILE.photo}
                  alt={`${PROFILE.name} portrait`}
                  width={730}
                  height={812}
                  sizes="(max-width: 1024px) 380px, 380px"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="text-[19px] leading-[1.65] text-fg/90 md:text-[24px] md:leading-[1.5]">
                I&apos;m <span className="text-fg">{PROFILE.name}</span> — a {PROFILE.title.toLowerCase()} from {PROFILE.location}. I turn messy,
                repetitive business processes into AI-powered flows, and I build the web apps around them. Right now I&apos;m a full-stack &amp; AI automation intern at{" "}
                <span className="text-cyan">Euroshub</span> while studying Computer Science.
              </p>
              <p className="mt-5 max-w-2xl text-[15.5px] leading-[1.75] text-muted">
                I like problems that sit between &ldquo;a model can do this&rdquo; and &ldquo;a person can actually use this&rdquo;: RAG assistants,
                agents that take real actions, meeting intelligence and computer vision. Clean code, clear communication, things that ship.
              </p>
              <a href="#contact" className="btn-ghost mt-7 h-11 px-6 text-[14px]">
                Let&apos;s have a chat
              </a>
            </Reveal>

            <ul className="mt-12 grid grid-cols-2 gap-3 md:gap-4">
              {STATS.map((s, i) => (
                <Reveal as="li" key={s.label} from="zoom" delay={i * 90}>
                  <div className={`h-full rounded-3xl p-5 md:p-7 ${s.tone}`}>
                    <div className="font-display text-[40px] font-bold leading-none tracking-[-0.04em] md:text-[60px]">{s.value}</div>
                    <div className="mt-2 text-[12.5px] font-medium opacity-80 md:text-[14px]">{s.label}</div>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        {/* What I do */}
        <Reveal className="mt-24">
          <p className="eyebrow">What I do</p>
        </Reveal>
        <ul className="mt-6 border-t border-line/15">
          {SERVICES.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 60}>
              <div className="group grid gap-2 border-b border-line/15 py-6 transition-colors hover:bg-line/[0.03] md:grid-cols-[80px_1fr_1.2fr] md:items-baseline md:gap-8 md:px-4 md:py-8">
                <span className="font-mono text-[12px] text-dim">0{i + 1}</span>
                <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] transition-transform duration-300 group-hover:translate-x-2 md:text-[36px]">
                  {s.title}
                </h3>
                <p className="text-[15px] leading-[1.7] text-muted">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </ul>

        {/* Skills */}
        <Reveal className="mt-20">
          <p className="eyebrow">Skills</p>
          <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Skills">
            {SKILLS.map((name) => (
              <li key={name} className="rounded-full border border-line/20 px-4 py-2 text-[14px] font-medium transition hover:border-transparent hover:bg-cyan hover:text-on">
                {name}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
