"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { NAV_LINKS, PROFILE } from "../data";

const Arrow = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 10 10 2M4 2h6v6" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
  </svg>
);

export function WorkLink({ href, children }: { href: string; children: string }) {
  return (
    <div className="worklink">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
      <Arrow />
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="nav">
        <a href="#top" aria-label={`${PROFILE.name} — home`}>
          <Image src={PROFILE.logo} alt="Logo" width={56} height={56} className="nav_logo" priority />
        </a>
        <nav className="nav_pill" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`}>
              {l.label}
            </a>
          ))}
          <a href="#contacts" className="is-cta">
            Contact Me
          </a>
        </nav>
        <div className="nav_links">
          <WorkLink href={PROFILE.linkedin}>LinkedIn</WorkLink>
          <WorkLink href={PROFILE.github}>GitHub</WorkLink>
        </div>
      </div>

      <div className="nav_mobile">
        <Image src={PROFILE.logo} alt="Logo" width={48} height={48} className="nav_logo" style={{ width: 48, height: 48 }} />
        <button className="burger" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </button>
        <div className={`drawer ${open ? "is-open" : ""}`} aria-hidden={!open}>
          <button className="close" onClick={() => setOpen(false)} aria-label="Close menu" tabIndex={open ? 0 : -1}>
            ✕
          </button>
          <nav>
            {NAV_LINKS.map((l) => (
              <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
                {l.label}
              </a>
            ))}
            <a href="#contacts" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              Contact Me
            </a>
            <a href={`mailto:${PROFILE.email}?subject=Let%27s%20talk`} tabIndex={open ? 0 : -1}>
              Book a call
            </a>
          </nav>
        </div>
      </div>
    </>
  );
}
