"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

const Room = dynamic(() => import("./three/Room"), { ssr: false });

const HOTSPOTS = [
  { id: "work", label: "Monitor → Work" },
  { id: "about", label: "Bookshelf → About" },
  { id: "experience", label: "Frame → Experience" },
  { id: "contact", label: "Phone → Contact" },
] as const;

/** Catches WebGL/context errors so the hero never breaks the page. */
class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function RoomStage() {
  const [ok, setOk] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOk(hasWebGL()), []);

  // Only render frames while the room is on screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div>
      <div
        ref={wrapRef}
        className="relative h-[420px] overflow-hidden rounded-[2rem] border border-line/15 sm:h-[520px] md:h-[640px] lg:h-[720px]"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 40%, rgb(var(--c-cyan) / 0.16), transparent 70%), radial-gradient(60% 50% at 85% 90%, rgb(var(--c-violet) / 0.14), transparent 70%), rgb(var(--c-bg-2))",
        }}
      >
        {ok && (
          <Boundary onError={() => setOk(false)}>
            <Room running={visible} onGo={go} />
          </Boundary>
        )}

        {ok === false && (
          <div className="absolute inset-0 grid place-items-center p-8 text-center">
            <p className="max-w-xs text-[14px] leading-[1.7] text-muted">
              The 3D room needs WebGL, which isn&apos;t available here. Use the links below to jump around.
            </p>
          </div>
        )}

        {ok === null && <div className="absolute inset-0 animate-pulse bg-line/[0.03]" aria-hidden="true" />}

        <p className="pointer-events-none absolute bottom-4 left-5 hidden font-mono text-[11px] uppercase tracking-[0.16em] text-dim sm:block">
          drag to look around · click objects
        </p>
        <p className="pointer-events-none absolute bottom-4 left-5 font-mono text-[11px] uppercase tracking-[0.16em] text-dim sm:hidden">
          swipe sideways to rotate
        </p>
      </div>

      {/* Same hotspots as real buttons: keyboard + screen-reader friendly */}
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Jump to a section">
        {HOTSPOTS.map((h) => (
          <li key={h.id}>
            <button type="button" onClick={() => go(h.id)} className="chip transition hover:border-transparent hover:bg-cyan hover:text-on">
              {h.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
