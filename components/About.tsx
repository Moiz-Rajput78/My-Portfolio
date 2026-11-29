import Image from "next/image";
import { ABOUT_HIGHLIGHTS, HERO_STATS, PROFILE, SERVICES, type ServiceIcon } from "./data";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import Tilt from "./ui/Tilt";

function ServiceGlyph({ icon, color }: { icon: ServiceIcon; color: string }) {
  const common = { width: 56, height: 56, viewBox: "0 0 64 64", fill: "none", stroke: color, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (icon === "ai")
    return (
      <svg {...common}>
        <rect x="6" y="24" width="14" height="14" rx="4" />
        <rect x="44" y="10" width="14" height="14" rx="4" />
        <rect x="44" y="40" width="14" height="14" rx="4" />
        <path d="M20 31h10m0 0V17h14M30 31v16h14" strokeDasharray="3 4" />
        <circle cx="30" cy="31" r="4" fill={color} />
      </svg>
    );
  if (icon === "agent")
    return (
      <svg {...common}>
        <path d="M32 8a14 14 0 0 1 14 14v4a14 14 0 0 1-28 0v-4A14 14 0 0 1 32 8Z" />
        <circle cx="26" cy="24" r="2.5" fill={color} />
        <circle cx="38" cy="24" r="2.5" fill={color} />
        <path d="M18 54c2-8 8-12 14-12s12 4 14 12M32 4v4M10 22H6M58 22h-4" />
      </svg>
    );
  if (icon === "web")
    return (
      <svg {...common}>
        <rect x="6" y="10" width="52" height="40" rx="6" />
        <path d="M6 20h52M24 30l-6 6 6 6M40 30l6 6-6 6M34 28l-4 16" />
        <path d="M24 56h16" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M10 12h30a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H24l-10 8v-8h-4a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6Z" />
      <path d="M50 24h4a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-2v8l-10-8H32" />
      <path d="M16 25h18" />
    </svg>
  );
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading id="about-title" index="01" eyebrow="Introduction" title="Overview." />

        <div className="mt-8 grid gap-12 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
          <Reveal from="left">
            <p className="text-[16.5px] leading-[1.9] text-muted">
              I&apos;m <strong className="font-semibold text-fg">Abdul Moiz</strong> — an AI Automation &amp; Full-Stack developer based
              in Pakistan. I love turning ideas into clean, usable products. From Flask apps and Next.js dashboards to RAG assistants,
              AI agents and vision models, I focus on practical tools that people actually use.
            </p>
            <p className="mt-4 text-[16.5px] leading-[1.9] text-muted">
              I currently work at a software house, where my work spans <span className="text-fg">AI automations</span>,{" "}
              <span className="text-fg">web development</span> and <span className="text-fg">customer support</span> — so I see
              problems from both sides: building the system, and helping the people who use it.
            </p>
            <p className="mt-4 text-[16.5px] leading-[1.9] text-muted">
              My approach is simple: clean code, clear UI, and shipping fast. I work across backend, frontend and AI — Python,
              TypeScript, Prisma, Tailwind, PyTorch and LLMs — to build modern apps that feel fast and thoughtful.
            </p>
            <dl className="mt-8 flex gap-10">
              {HERO_STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-[30px] font-bold leading-none text-grad">{s.value}</dd>
                  <dd className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-dim" aria-hidden="true">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="mt-7 flex flex-wrap gap-2" aria-label="Strengths">
              {ABOUT_HIGHLIGHTS.map((h) => (
                <li key={h.k} className="chip px-3 py-1.5 text-[11.5px]" title={h.d}>
                  <span className="mr-1.5 text-cyan">◆</span>
                  {h.t}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal from="right" className="mx-auto w-full max-w-[340px]">
            <Tilt max={10} className="rounded-[24px] bg-gradient-to-br from-cyan via-blue to-violet p-[1.5px] shadow-[0_30px_80px_-30px_rgb(var(--c-violet)/0.7)]">
              <div className="relative overflow-hidden rounded-[23px] bg-bg">
                <Image
                  src={PROFILE.photo}
                  alt="Portrait of Abdul Moiz"
                  width={730}
                  height={812}
                  sizes="340px"
                  className="aspect-[4/4.4] w-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 pt-16">
                  <div className="font-display text-[20px] font-bold text-white">{PROFILE.name}</div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan">{PROFILE.title}</div>
                </div>
                <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[10px] text-white backdrop-blur">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> {PROFILE.location}
                </span>
              </div>
            </Tilt>
          </Reveal>
        </div>

        {/* Service cards (gradient border + strong tilt, like the reference) */}
        <ul className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Reveal as="li" key={s.title} from="left" delay={i * 140}>
              <Tilt max={16} className="h-full rounded-[22px] p-[1.5px] shadow-[0_35px_120px_-15px_rgb(33_30_53/0.6)]">
                <div className="absolute inset-0 rounded-[22px]" style={{ background: `linear-gradient(135deg, ${s.colors[0]}, ${s.colors[1]})` }} aria-hidden="true" />
                <div className="relative flex h-full min-h-[250px] flex-col items-center justify-evenly gap-4 rounded-[21px] bg-surface px-6 py-8 text-center">
                  <span className="depth grid h-20 w-20 place-items-center rounded-2xl" style={{ background: `${s.colors[0]}14`, boxShadow: `0 0 40px -12px ${s.colors[0]}` }}>
                    <ServiceGlyph icon={s.icon} color={s.colors[0]} />
                  </span>
                  <h3 className="depth-sm font-display text-[19px] font-bold leading-tight text-fg">{s.title}</h3>
                  <p className="text-[13px] leading-[1.6] text-muted">{s.desc}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
