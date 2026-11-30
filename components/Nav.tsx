"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { NAV_LINKS, PROFILE } from "./data";
import { LinkedInIcon, MoonIcon, SunIcon } from "./ui/Icons";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [isLight, setIsLight] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Theme: read what the boot script applied, persist with the original key.
  useEffect(() => {
    setIsLight(document.documentElement.getAttribute("data-theme") === "light");
  }, []);

  const toggleTheme = () => {
    const next = !isLight;
    setIsLight(next);
    const root = document.documentElement;
    if (next) root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    try {
      localStorage.setItem("moiz-theme", next ? "light" : "dark");
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section highlight.
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Close mobile menu with Escape; lock scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`transition-all duration-500 ${scrolled || open ? "glass border-x-0 border-t-0" : "border-b border-transparent"}`}>
        <nav aria-label="Primary" className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 md:px-8">
          <a href="#top" className="flex items-center gap-2.5" aria-label={`${PROFILE.name} — home`}>
            <Image src={PROFILE.logo} alt="" width={32} height={32} className="h-8 w-8 rounded-[9px] object-cover" priority />
            <span className="font-display text-[20px] font-bold leading-none tracking-[-0.03em]">
              moiz<span className="text-cyan">.</span>
            </span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  aria-current={active === l.id ? "true" : undefined}
                  className={`rounded-full px-4 py-2 text-[14.5px] font-medium transition-colors ${
                    active === l.id ? "bg-fg text-bg" : "text-fg/70 hover:text-fg"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="icon-btn hidden sm:grid">
              <LinkedInIcon />
            </a>
            <button onClick={toggleTheme} className="icon-btn" aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}>
              {isLight ? <MoonIcon /> : <SunIcon />}
            </button>
            <a href="#contact" className="btn-primary hidden h-10 px-5 text-[13.5px] sm:inline-flex">
              Contact me
            </a>
            <button
              onClick={() => setOpen((v) => !v)}
              className="icon-btn md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <span className="relative block h-3 w-4" aria-hidden="true">
                <span className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 top-1.5 h-[1.5px] w-4 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
                <span className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </nav>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-x-0 bottom-0 top-[68px] bg-bg transition-all duration-300 md:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <ul className="flex flex-col px-6 pt-6">
          {NAV_LINKS.map((l, i) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className="flex items-baseline gap-4 border-b border-line/10 py-5 font-display text-[40px] font-bold tracking-[-0.03em]"
              >
                <span className="font-mono text-[11px] text-dim">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
