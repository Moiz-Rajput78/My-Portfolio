"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import SectionHeading from "./ui/SectionHeading";
import { SceneBoundary, supports3D, useInView, useIsLight } from "./ui/three-utils";

const WorkstationCanvas = dynamic(() => import("./three/Workstation"), { ssr: false });

/** "my desk." — the interactive 3D PC (Moiz OS, power button, RGB hardware). */
export default function Workspace() {
  const [mode, setMode] = useState<"poster" | "3d">("poster");
  const [compact, setCompact] = useState(false);
  const [ready, setReady] = useState(false);
  const [stageRef, inView] = useInView<HTMLDivElement>("0px");
  const isLight = useIsLight();
  const [zoomed, setZoomed] = useState(false);
  const [power, setPower] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const evaluate = () => {
      setMode(supports3D() ? "3d" : "poster");
      setCompact(window.innerWidth < 1024);
    };
    evaluate();
    const mqs = ["(min-width: 768px)", "(min-width: 1024px)", "(prefers-reduced-motion: reduce)"].map((q) => window.matchMedia(q));
    mqs.forEach((m) => m.addEventListener("change", evaluate));
    return () => mqs.forEach((m) => m.removeEventListener("change", evaluate));
  }, []);

  // Leaving the section while using the computer exits it.
  useEffect(() => {
    if (!inView && zoomed) setZoomed(false);
  }, [inView, zoomed]);

  // When the computer is in use, centre the stage in the viewport.
  const onZoom = useCallback(
    (z: boolean) => {
      setZoomed(z);
      if (z) stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [stageRef]
  );

  const fallBack = useCallback(() => {
    setMode("poster");
    setReady(false);
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <section ref={sectionRef} id="workspace" aria-labelledby="workspace-title" className="relative pt-16 md:pt-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          id="workspace-title"
          index="00"
          eyebrow="my desk · interactive"
          title="my desk"
          intro="This is my setup in 3D — and it works. Click the monitor to use Moiz OS (apps, live AI studio, a real terminal), click the PC to switch it off and on, or drag to look around."
        />
      </div>

      <div ref={stageRef} className="relative mt-6 h-[300px] w-full sm:h-[420px] md:h-[min(82vh,780px)]">
        {mode === "poster" && (
          <div className="absolute inset-0 flex items-center justify-center px-4">
            <Image
              src="/images/hero-workstation.webp"
              alt="My 3D desk: a PC whose monitor runs Moiz OS, with AI automation and customer-support holograms"
              width={1200}
              height={760}
              className="h-full w-auto max-w-full object-contain"
            />
          </div>
        )}
        {mode === "3d" && (
          <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-90"}`}>
            <SceneBoundary onError={fallBack}>
              <WorkstationCanvas
                compact={compact}
                isLight={isLight}
                running={inView}
                zoomed={zoomed}
                power={power}
                onZoom={onZoom}
                onPower={setPower}
                onReady={onReady}
                onLost={fallBack}
              />
            </SceneBoundary>
          </div>
        )}

        {mode === "3d" && ready && !zoomed && (
          <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-wrap items-center justify-center gap-2 md:flex">
            <p className="hand rounded-full border border-line/15 bg-bg/80 px-4 py-1.5 text-[17px] text-fg/90">↖ click the monitor to use my PC</p>
            <button
              type="button"
              onClick={() => setPower((p) => !p)}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-line/20 bg-bg/80 px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-fg transition hover:bg-fg hover:text-bg"
              aria-pressed={power}
            >
              <span className={`h-2 w-2 rounded-full ${power ? "bg-green shadow-[0_0_8px_rgb(var(--c-green))]" : "bg-coral"}`} />
              ⏻ power {power ? "on" : "off"}
            </button>
            <p className="rounded-full border border-line/15 bg-bg/80 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-dim">⟲ drag to rotate</p>
          </div>
        )}

        {mode === "3d" && zoomed && (
          <div className="absolute inset-x-0 top-3 z-20 flex flex-wrap items-center justify-center gap-3 px-4">
            <button type="button" onClick={() => setZoomed(false)} className="btn-ghost h-10 px-4 text-[13px]">
              ← exit computer <kbd className="ml-1 rounded border border-line/30 px-1.5 font-mono text-[10px] text-dim">Esc</kbd>
            </button>
            <p className="hand rounded-full border border-line/15 bg-bg/80 px-4 py-1.5 text-[17px] text-fg/90">click the apps · type to use the terminal</p>
          </div>
        )}
      </div>
    </section>
  );
}
