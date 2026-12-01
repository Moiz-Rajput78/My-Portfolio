"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { CONTACT_ENDPOINT, PROFILE } from "../data";

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

/** Working contact form (FormSubmit → PROFILE.email), shown in a modal. */
export function ContactModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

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
        body: JSON.stringify({ ...form, _subject: `Portfolio message from ${form.name}`, _template: "table", _captcha: "false" }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      if (res.ok && (data.success === true || data.success === "true")) {
        setStatus({ kind: "sent", message: "Thank you! I'll get back to you as soon as possible." });
        setForm({ name: "", email: "", message: "" });
      } else if (data.message && /activat/i.test(data.message)) {
        setStatus({ kind: "error", message: `The form is being activated. Please email me directly at ${PROFILE.email} for now.` });
      } else {
        setStatus({ kind: "error", message: `Couldn't send right now. Please email me directly at ${PROFILE.email}.` });
      }
    } catch {
      setStatus({ kind: "error", message: `Network error. Please email me directly at ${PROFILE.email}.` });
    }
  };

  return (
    <div className="modal_back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="cm-title">
        <button className="x" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <h3 id="cm-title">Say hello</h3>
        <p className="sub">Tell me about your project — I usually reply within a day.</p>
        <form onSubmit={onSubmit} noValidate>
          <input type="text" name="_honey" tabIndex={-1} autoComplete="off" style={{ display: "none" }} aria-hidden="true" />
          <input name="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={update("name")} aria-label="Your name" />
          <input name="email" type="email" autoComplete="email" placeholder="Your email" value={form.email} onChange={update("email")} aria-label="Your email" />
          <textarea name="message" rows={5} placeholder="What do you want to build?" value={form.message} onChange={update("message")} aria-label="Your message" />
          <button type="submit" className="btn btn-active" disabled={status.kind === "sending"} style={{ justifyContent: "center" }}>
            {status.kind === "sending" ? "Sending…" : "Send message"}
          </button>
          <p className={`status ${status.kind === "sent" ? "ok" : status.kind === "error" ? "err" : ""}`} role="status" aria-live="polite">
            {status.message}
          </p>
        </form>
      </div>
    </div>
  );
}

export default function Contact() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <section id="contacts" className="contact" aria-labelledby="contact-title">
        <Image src={PROFILE.photo} alt={`${PROFILE.name} portrait`} width={300} height={400} className="video_call" />
        <div className="cta">
          <h5 id="contact-title">That&apos;s It</h5>
          <p>Got an AI automation to build, an agent to ship or a web app to launch? Let&apos;s talk — I&apos;m available for work in 2026.</p>
          <div className="buttons">
            <button type="button" className="btn btn-active" onClick={() => setOpen(true)}>
              Send Email
            </button>
            <a className="btn" href={`mailto:${PROFILE.email}?subject=Let%27s%20have%20a%20call`}>
              Book a Call
            </a>
          </div>
        </div>
      </section>
      {open && <ContactModal onClose={() => setOpen(false)} />}
    </>
  );
}
