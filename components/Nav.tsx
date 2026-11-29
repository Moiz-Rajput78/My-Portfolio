"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { NAV_LINKS, PROFILE } from "./data";
import { MoonIcon, SunIcon } from "./ui/Icons";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [isLight, setIsLight] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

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

  // Scroll progress bar + compact header state.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        setScrolled(window.scrollY > 12);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Active section highlight.
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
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
      <div
        className={`transition-all duration-500 ${scrolled || open ? "glass border-x-0 border-t-0" : "border-b border-transparent"}`}
      >
        <nav aria-label="Primary" className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 md:px-8">
          <a href="#top" className="flex items-center gap-3" aria-label={`${PROFILE.name} — home`}>
            <Image src={PROFILE.logo} alt="" width={36} height={36} className="h-9 w-9 rounded-[10px] object-cover ring-1 ring-line/20" priority />
            <span className="font-display text-[17px] font-bold tracking-tight">
              &lt;Moiz<span className="text-cyan">/</span>&gt;
            </span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  aria-current={active === l.id ? "true" : undefined}
                  className={`relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    active === l.id ? "text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {active === l.id && <span className="absolute inset-0 -z-10 rounded-full bg-line/10 ring-1 ring-line/20" />}
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-widest text-cyan sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" /> Available 2026
            </span>
            <button onClick={toggleTheme} className="icon-btn" aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}>
              {isLight ? <MoonIcon /> : <SunIcon />}
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              className="icon-btn lg:hidden"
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
        <div className="h-px w-full overflow-hidden">
          <div ref={barRef} className="h-full origin-left bg-gradient-to-r from-cyan via-blue to-violet" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`glass fixed inset-x-0 top-[69px] bottom-0 border-x-0 border-b-0 transition-all duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-1 px-6 pt-8">
          {NAV_LINKS.map((l, i) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className="flex items-baseline gap-4 border-b border-line/10 py-4 font-display text-[28px] font-semibold"
              >
                <span className="font-mono text-[11px] text-cyan">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
