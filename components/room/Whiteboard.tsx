"use client";

import { useEffect, useRef, useState } from "react";

const COLORS = ["#1b1b1b", "#1f4fd6", "#d62b2b", "#1d9a4a"];

/** Freehand whiteboard: pointer events (mouse, touch, pen), colour swatches, eraser, clear. */
export default function Whiteboard({ onExit }: { onExit: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [erase, setErase] = useState(false);
  const drawing = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  // Size the bitmap to the displayed size × devicePixelRatio, once.
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = r.width * dpr;
    c.height = r.height * dpr;
    const g = c.getContext("2d")!;
    g.scale(dpr, dpr);
    g.fillStyle = "#fbfaf6";
    g.fillRect(0, 0, r.width, r.height);
    g.lineCap = "round";
    g.lineJoin = "round";
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onExit();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onExit]);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e: React.PointerEvent) => {
    drawing.current = true;
    last.current = pos(e);
    ref.current?.setPointerCapture(e.pointerId);
    move(e); // draw a dot on tap
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const g = ref.current!.getContext("2d")!;
    const p = pos(e);
    g.strokeStyle = erase ? "#fbfaf6" : color;
    g.lineWidth = erase ? 28 : 4;
    g.beginPath();
    g.moveTo(last.current.x, last.current.y);
    g.lineTo(p.x + 0.01, p.y + 0.01);
    g.stroke();
    last.current = p;
  };
  const up = () => {
    drawing.current = false;
  };
  const clear = () => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    const r = c.getBoundingClientRect();
    g.fillStyle = "#fbfaf6";
    g.fillRect(0, 0, r.width, r.height);
  };

  return (
    <div className="board" role="dialog" aria-label="Whiteboard">
      <div className="sheet">
        <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Drawing area" />
        <div className="tools">
          {COLORS.map((c) => (
            <button key={c} type="button" className={`sw ${!erase && color === c ? "on" : ""}`} style={{ background: c }} onClick={() => { setColor(c); setErase(false); }} aria-label={`Pen ${c}`} />
          ))}
          <button type="button" className={`pillbtn`} onClick={() => setErase((v) => !v)} aria-pressed={erase}>
            {erase ? "Eraser on" : "Eraser"}
          </button>
          <button type="button" className="pillbtn" onClick={clear}>
            Clear
          </button>
          <button type="button" className="pillbtn" onClick={onExit} style={{ marginLeft: "auto" }}>
            ← Exit
          </button>
        </div>
      </div>
    </div>
  );
}
