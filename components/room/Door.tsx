"use client";

import { useEffect, useRef, useState } from "react";

/** Short wooden "knock" made with Web Audio (no asset). Silent if audio is unavailable/blocked. */
function knock() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
    window.setTimeout(() => ctx.close().catch(() => undefined), 400);
  } catch {
    /* ignore */
  }
}

/**
 * Entrance: a closed door. Knock twice (click / tap / Enter) and it swings open onto the room.
 * `open` is controlled by the parent so the room can start its camera walk-in at the same time.
 */
export default function Door({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const [knocks, setKnocks] = useState(0);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onKnock = () => {
    if (open) return;
    knock();
    const n = knocks + 1;
    window.clearTimeout(timer.current);
    if (n >= 2) {
      setKnocks(2);
      onOpen();
      return;
    }
    setKnocks(n);
    timer.current = window.setTimeout(() => setKnocks(0), 2200);
  };

  return (
    <div className={`door_scene ${open ? "is-open" : ""}`} aria-hidden={open}>
      <div className="door_frame">
        <button type="button" className="door_leaf" onClick={onKnock} aria-label="Knock on the door to come in" tabIndex={open ? -1 : 0}>
          <span className="door_knock" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 27q4.5-7 9 0q4.5-7 9 0q4.5-7 9 0q4.5-7 9 0" />
              <path d="M14 27v12q0 13 15 13h7q14 0 14-13V27" />
              <path d="M23 27v8M32 27v8M41 27v8" />
            </svg>
            <p>{knocks === 0 ? "Knock on the door" : "Once more!"}</p>
          </span>
          <span className="door_count" aria-hidden="true">
            <i className={knocks >= 1 ? "on" : ""} />
            <i className={knocks >= 2 ? "on" : ""} />
          </span>
          <span className="door_lever" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
