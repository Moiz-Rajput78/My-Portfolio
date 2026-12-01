"use client";

import { useEffect, useState } from "react";

type View = "3d" | "classic";

/**
 * Pill switch between the 3D room and the classic page. In classic mode it pulses a few times and
 * shows a one-time hint so visitors discover the room.
 */
export default function ViewSwitch({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const [hint, setHint] = useState(false);
  const is3d = view === "3d";

  useEffect(() => {
    if (is3d) return;
    let seen = false;
    try {
      seen = localStorage.getItem("switch_hint") === "1";
    } catch {
      /* ignore */
    }
    if (seen) return;
    const show = window.setTimeout(() => setHint(true), 1800);
    const hide = window.setTimeout(() => {
      setHint(false);
      try {
        localStorage.setItem("switch_hint", "1");
      } catch {
        /* ignore */
      }
    }, 7500);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [is3d]);

  return (
    <div className={`switch_wrap ${is3d ? "is-top" : "is-bottom"}`}>
      <div className={`switch ${!is3d && hint ? "pulse" : ""}`} role="group" aria-label="Choose view">
        <span className="thumb" style={{ transform: is3d ? "translateX(0)" : "translateX(100%)" }} aria-hidden="true" />
        <button type="button" className={is3d ? "on" : ""} onClick={() => onChange("3d")} aria-pressed={is3d}>
          🚪 3D Room
        </button>
        <button type="button" className={!is3d ? "on" : ""} onClick={() => onChange("classic")} aria-pressed={!is3d}>
          Classic
        </button>
      </div>
      <div className={`hint ${hint && !is3d ? "show" : ""}`} role="status">
        Psst — try the 3D room. Knock on the door!
      </div>
    </div>
  );
}
