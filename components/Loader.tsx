"use client";

import { useEffect, useState } from "react";

/**
 * Short intro animation on the first visit of a session.
 * Hides on window load (min 700ms, max 2.6s). CSS also removes it after 3.5s
 * as a safety net, and it is skipped entirely for reduced-motion users.
 */
export default function Loader() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("no-loader")) {
      setDone(true);
      return;
    }
    const start = performance.now();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, 700 - (performance.now() - start));
      window.setTimeout(() => {
        setDone(true);
        try {
          sessionStorage.setItem("moiz-loaded", "1");
        } catch {
          /* storage unavailable — ignore */
        }
      }, wait);
    };
    const hardStop = window.setTimeout(finish, 2600);
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    return () => {
      window.clearTimeout(hardStop);
      window.removeEventListener("load", finish);
    };
  }, []);

  return (
    <div className={`loader ${done ? "is-done" : ""}`} aria-hidden="true">
      <div className="flex flex-col items-center">
        <div className="relative grid h-20 w-20 place-items-center">
          <span className="absolute inset-0 rounded-full border border-cyan/40" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />
          <span className="absolute inset-2 rounded-full border border-violet/40 spin-slow" style={{ animationDuration: "3s", borderTopColor: "rgb(var(--c-cyan))" }} />
          <span className="font-display text-[18px] font-bold text-fg">MR</span>
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.3em] text-muted">Initializing digital universe</p>
        <div className="mt-4 h-[2px] w-48 overflow-hidden rounded-full bg-line/15">
          <div className="loader-bar h-full w-1/2 rounded-full bg-gradient-to-r from-cyan via-blue to-violet" />
        </div>
      </div>
    </div>
  );
}
