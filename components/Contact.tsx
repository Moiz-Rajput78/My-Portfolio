"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { CONTACT_ENDPOINT, NAV_LINKS, PROFILE } from "./data";
import { ArrowUpRight, CheckIcon, CopyIcon, GitHubIcon, LinkedInIcon, MailIcon } from "./ui/Icons";
import Reveal from "./ui/Reveal";
import { SceneBoundary, supports3D, useInView, useIsLight } from "./ui/three-utils";

const AIGlobeCanvas = dynamic(() => import("./three/AIGlobe"), { ssr: false });
const StarsCanvas = dynamic(() => import("./three/Stars"), { ssr: false });

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

const LINKS: { label: string; value: string; href: string; icon: ReactNode; color: string; external: boolean }[] = [
  { label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}`, icon: <MailIcon />, color: "#6e8eef", external: false },
  { label: "GitHub", value: "Moiz-Rajput78", href: PROFILE.github, icon: <GitHubIcon />, color: "#c3a3f5", external: true },
  { label: "LinkedIn", value: "moiz-rajput", href: PROFILE.linkedin, icon: <LinkedInIcon />, color: "#f28cb1", external: true },
];

const inputCls =
  "w-full rounded-xl border border-line/15 bg-bg/70 px-5 py-4 text-[15px] font-medium text-fg outline-none transition placeholder:text-dim focus:border-cyan/60 focus:ring-2 focus:ring-cyan/20";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [sectionRef, inView] = useInView<HTMLElement>("200px");
  const isLight = useIsLight();

  useEffect(() => setUse3D(supports3D(0)), []);

  const update = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const honey = (e.currentTarget.elements.namedItem("_honey") as HTMLInputElement | null)?.value;
    if (honey) return; // bot
    if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 5) {
      setStatus({ kind: "error", message: "Please fill in your name, a valid email and a message." });
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
          _subject: `Portfolio message from ${form.name}`,
          _template: "table",
          _captcha: "false",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      const ok = res.ok && (data.success === true || data.success === "true");
      if (ok) {
        setStatus({ kind: "sent", message: "Thank you! I'll get back to you as soon as possible." });
        setForm({ name: "", email: "", message: "" });
      } else if (data.message && /activat/i.test(data.message)) {
        // FormSubmit: first message ever — owner must click the activation email once.
        setStatus({ kind: "error", message: `The form is being activated. Please email me directly at ${PROFILE.email} for now.` });
      } else {
        setStatus({
          kind: "error",
          message: `Couldn't send right now${data.message ? ` (${data.message})` : ""}. Please email me directly at ${PROFILE.email}.`,
        });
      }
    } catch {
      setStatus({ kind: "error", message: `Network error. Please email me directly at ${PROFILE.email}.` });
    }
  };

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
    <section ref={sectionRef} id="contact" aria-labelledby="contact-title" className="relative z-0 overflow-hidden pt-24 md:pt-32">
      {use3D && (
        <div className="absolute inset-0 -z-10">
          <StarsCanvas running={inView} color={isLight ? "#8e6bd1" : "#c3a3f5"} />
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-col-reverse gap-10 px-4 md:px-8 xl:flex-row">
        {/* Form */}
        <Reveal from="left" className="xl:flex-[0.8]">
          <div className="glass rounded-3xl p-6 sm:p-8">
            <p className="eyebrow">Get in touch</p>
            <h2 id="contact-title" className="mt-2 font-display text-[40px] font-bold leading-none tracking-[-0.03em] sm:text-[56px]">
              contact<span className="text-violet">.</span>
            </h2>
            <p className="mt-3 text-[14.5px] leading-[1.7] text-muted">
              Have a project in mind? Let&apos;s build something great together — AI automations, full-stack web apps or support
              workflows.
            </p>

            <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-6" noValidate>
              <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <label className="flex flex-col">
                <span className="mb-3 font-medium text-fg">Your Name</span>
                <input name="name" type="text" required autoComplete="name" value={form.name} onChange={update("name")} placeholder="What's your good name?" className={inputCls} />
              </label>
              <label className="flex flex-col">
                <span className="mb-3 font-medium text-fg">Your Email</span>
                <input name="email" type="email" required autoComplete="email" value={form.email} onChange={update("email")} placeholder="What's your email address?" className={inputCls} />
              </label>
              <label className="flex flex-col">
                <span className="mb-3 font-medium text-fg">Your Message</span>
                <textarea name="message" required rows={6} value={form.message} onChange={update("message")} placeholder="What do you want to say?" className={`${inputCls} resize-y`} />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" disabled={status.kind === "sending"} className="btn-primary disabled:cursor-wait disabled:opacity-70">
                  {status.kind === "sending" ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Sending…
                    </>
                  ) : (
                    "Send Message"
                  )}
                </button>
                <button type="button" onClick={copyEmail} className="btn-ghost h-12 px-4">
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  {copied ? "Copied!" : "Copy email"}
                </button>
              </div>

              <p
                role="status"
                aria-live="polite"
                className={`min-h-[1.5em] text-[13.5px] ${status.kind === "sent" ? "text-emerald-500" : status.kind === "error" ? "text-rose-400" : "text-dim"}`}
              >
                {status.message}
              </p>
            </form>

            <ul className="mt-2 grid gap-3 border-t border-line/10 pt-6 sm:grid-cols-3">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-3 rounded-xl border border-line/10 bg-bg/50 p-3 transition hover:-translate-y-0.5 hover:border-cyan/40"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg" style={{ background: `${l.color}1f`, color: l.color }}>
                      {l.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.18em] text-dim">{l.label}</span>
                      <span className="block truncate text-[13px] font-medium">{l.value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* AI network globe */}
        <Reveal from="right" className="h-[340px] md:h-[520px] xl:h-auto xl:min-h-[600px] xl:flex-1">
          {use3D ? (
            <SceneBoundary onError={() => setUse3D(false)}>
              <AIGlobeCanvas running={inView} />
            </SceneBoundary>
          ) : (
            <div className="grid h-full place-items-center" aria-hidden="true">
              <div className="relative aspect-square h-[80%] rounded-full border border-cyan/30 bg-[radial-gradient(circle_at_35%_30%,rgb(var(--c-blue)/0.45),rgb(var(--c-bg))_65%)] shadow-[0_0_120px_-20px_rgb(var(--c-cyan)/0.6)]">
                <span className="spin-slow absolute inset-[-12%] rounded-full border border-dashed border-violet/40" />
              </div>
            </div>
          )}
        </Reveal>
      </div>

      <footer className="mx-auto mt-24 max-w-7xl border-t border-line/10 px-4 py-10 md:px-8">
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
            {LINKS.map((l) => (
              <a key={l.label} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="icon-btn" aria-label={l.label}>
                {l.icon}
              </a>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2 text-[11px] leading-[1.6] text-dim md:flex-row md:justify-between">
          <p>© 2026 {PROFILE.brand} • Built with Next.js, Three.js &amp; Tailwind</p>
          <p>
            3D model: &ldquo;
            <a className="underline hover:text-fg" href="https://sketchfab.com/3d-models/gaming-desktop-pc-d1d8282c9916438091f11aeb28787b66" target="_blank" rel="noopener noreferrer">
              Gaming Desktop PC
            </a>
            &rdquo; by Yolala1232, CC-BY-4.0 (screen modified) • Logos: Simple Icons (CC0) <ArrowUpRight className="inline" width={10} height={10} />
          </p>
        </div>
      </footer>
    </section>
  );
}
