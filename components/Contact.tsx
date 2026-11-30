"use client";

import Image from "next/image";
import { useState, type FormEvent, type ReactNode } from "react";
import { CONTACT_ENDPOINT, NAV_LINKS, PROFILE } from "./data";
import { ArrowUpRight, CheckIcon, CopyIcon, GitHubIcon, LinkedInIcon, MailIcon } from "./ui/Icons";
import Reveal from "./ui/Reveal";

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

const LINKS: { label: string; value: string; href: string; icon: ReactNode; external: boolean }[] = [
  { label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}`, icon: <MailIcon />, external: false },
  { label: "GitHub", value: "Moiz-Rajput78", href: PROFILE.github, icon: <GitHubIcon />, external: true },
  { label: "LinkedIn", value: "moiz-rajput7", href: PROFILE.linkedin, icon: <LinkedInIcon />, external: true },
];

const inputCls =
  "w-full rounded-2xl border border-line/20 bg-transparent px-5 py-4 text-[15px] font-medium text-fg outline-none transition placeholder:text-dim focus:border-cyan focus:ring-2 focus:ring-cyan/25";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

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
    <section id="contact" aria-labelledby="contact-title" className="relative px-4 pt-24 md:px-8 md:pt-32">
      <div className="mx-auto max-w-7xl">
        {/* Closing CTA panel */}
        <Reveal from="zoom">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-cyan p-8 text-on sm:p-12 md:p-16">
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.18em] opacity-70">04 — Contact</p>
            <h2 id="contact-title" className="mt-4 font-display text-[56px] font-bold leading-[0.9] tracking-[-0.055em] sm:text-[96px] md:text-[150px]">
              That&apos;s it<span className="serif">.</span>
              <br />
              <span className="serif">Let&apos;s talk.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[17px] font-medium leading-[1.55] opacity-80 md:text-[20px]">
              Got a project, an automation to build or a role to fill? Send a message — I reply fast.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-on px-6 text-[14px] font-semibold text-cyan transition duration-300 hover:-translate-y-0.5 hover:-rotate-1"
              >
                Send email <ArrowUpRight />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-on/40 px-6 text-[14px] font-semibold transition duration-300 hover:-translate-y-0.5 hover:rotate-1 hover:bg-on hover:text-cyan"
              >
                Connect on LinkedIn
              </a>
            </div>
          </div>
        </Reveal>

        {/* Form + links */}
        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal from="left">
            <p className="eyebrow">Prefer the form?</p>
            <h3 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-[-0.03em] md:text-[44px]">
              Drop a <span className="serif text-cyan">message.</span>
            </h3>
            <ul className="mt-8 grid gap-3">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-4 rounded-2xl border border-line/15 p-4 transition hover:-translate-y-0.5 hover:border-cyan"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-line/10 transition group-hover:bg-cyan group-hover:text-on">{l.icon}</span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-dim">{l.label}</span>
                      <span className="block truncate text-[15px] font-medium">{l.value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal from="right">
            <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
              <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <label className="flex flex-col">
                <span className="mb-2 text-[14px] font-medium text-muted">Your name</span>
                <input name="name" type="text" required autoComplete="name" value={form.name} onChange={update("name")} placeholder="What's your good name?" className={inputCls} />
              </label>
              <label className="flex flex-col">
                <span className="mb-2 text-[14px] font-medium text-muted">Your email</span>
                <input name="email" type="email" required autoComplete="email" value={form.email} onChange={update("email")} placeholder="What's your email address?" className={inputCls} />
              </label>
              <label className="flex flex-col">
                <span className="mb-2 text-[14px] font-medium text-muted">Your message</span>
                <textarea name="message" required rows={6} value={form.message} onChange={update("message")} placeholder="What do you want to say?" className={`${inputCls} resize-y`} />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" disabled={status.kind === "sending"} className="btn-primary disabled:cursor-wait disabled:opacity-70">
                  {status.kind === "sending" ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-on/40 border-t-on" /> Sending…
                    </>
                  ) : (
                    "Send message"
                  )}
                </button>
                <button type="button" onClick={copyEmail} className="btn-ghost h-12 px-5">
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  {copied ? "Copied!" : "Copy email"}
                </button>
              </div>

              <p
                role="status"
                aria-live="polite"
                className={`min-h-[1.5em] text-[13.5px] ${status.kind === "sent" ? "text-green" : status.kind === "error" ? "text-coral" : "text-dim"}`}
              >
                {status.message}
              </p>
            </form>
          </Reveal>
        </div>
      </div>

      <footer className="mx-auto mt-28 max-w-7xl border-t border-line/15 px-0 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5 font-display text-[20px] font-bold tracking-[-0.03em]">
              <Image src={PROFILE.logo} alt="" width={32} height={32} className="h-8 w-8 rounded-[9px] object-cover" />
              moiz<span className="text-cyan">.</span>
            </div>
            <p className="mt-3 max-w-xs text-[13.5px] leading-[1.65] text-muted">AI automation &amp; full-stack developer building agents, workflows and web apps.</p>
          </div>
          <nav aria-label="Footer">
            <p className="eyebrow">Sections</p>
            <ul className="mt-4 space-y-2.5 text-[14.5px]">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} className="text-muted transition hover:text-fg">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow">Links</p>
            <ul className="mt-4 space-y-2.5 text-[14.5px]">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="text-muted transition hover:text-fg">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Currently</p>
            <p className="mt-4 text-[14.5px] leading-[1.65] text-muted">
              Intern at Euroshub · studying BSCS at CAS University · open to new opportunities in 2026.
            </p>
          </div>
        </div>
        <p className="mt-12 text-[12px] text-dim">
          © 2026 {PROFILE.brand} · Built with Next.js &amp; Tailwind
        </p>
      </footer>
    </section>
  );
}
