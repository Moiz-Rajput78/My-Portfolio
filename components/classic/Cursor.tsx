"use client";

import { useEffect, useRef } from "react";

/**
 * Custom cursor: a difference-blended dot that follows the pointer instantly and a ring that trails it.
 * The ring grows into a "View" bubble over `.view` elements and into an arrow bubble over `.go` rows.
 * Only active on fine pointers on wide screens (matches the `has-cursor` class set before paint).
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.innerWidth <= 768) return;
    document.documentElement.classList.add("has-cursor");

    let x = -100,
      y = -100,
      rx = -100,
      ry = -100,
      raf = 0;

    const setMode = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const r = ring.current;
      if (!r) return;
      r.classList.remove("is-view", "is-go", "is-link");
      if (!el) return;
      if (el.closest(".view")) {
        r.classList.add("is-view");
        if (label.current) label.current.textContent = "View";
      } else if (el.closest(".go .work_row")) {
        r.classList.add("is-go");
        if (label.current) label.current.textContent = "";
      } else if (el.closest("a, button, [role='button'], .skill")) {
        r.classList.add("is-link");
        if (label.current) label.current.textContent = "";
      }
    };

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      dot.current?.classList.remove("is-hidden");
      ring.current?.classList.remove("is-hidden");
      setMode(e.target);
    };
    const onLeave = () => {
      dot.current?.classList.add("is-hidden");
      ring.current?.classList.add("is-hidden");
    };

    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={dot} className="cursor-dot is-hidden" aria-hidden="true" />
      <div ref={ring} className="cursor-ring is-hidden" aria-hidden="true">
        <span ref={label} />
      </div>
    </>
  );
}
