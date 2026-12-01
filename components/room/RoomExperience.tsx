"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { HotId } from "../three/Room";
import Door from "./Door";
import { AboutPanel, CallDialog, ExperiencePanel, TasksPanel, WorkPanel } from "./Panels";
import Whiteboard from "./Whiteboard";

const Room = dynamic(() => import("../three/Room"), { ssr: false });

type Props = { onSwitch: (view: "classic", hash?: string) => void };

/**
 * Full-screen 3D room: loader → closed door (knock twice) → camera walks in → click objects
 * (monitor, bookshelf, wall frame, phone, notebook, whiteboard). Day/night toggle on the top right.
 */
export default function RoomExperience({ onSwitch }: Props) {
  const [ready, setReady] = useState(false);
  const [minDone, setMinDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const [doorOpen, setDoorOpen] = useState(false);
  const [focus, setFocus] = useState<HotId | null>(null);
  const [night, setNight] = useState(false);
  const [visible, setVisible] = useState(true);

  const entered = doorOpen && ready;
  const loaded = ready && minDone && progress >= 100;

  // remembered preferences
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // deep links: ?door=open skips the entrance, ?focus=work|about|experience|call|tasks|board jumps to an object, ?night=1
    if (q.get("door") === "open" || q.get("focus")) setDoorOpen(true);
    const f = q.get("focus");
    if (f && ["work", "about", "experience", "call", "tasks", "board"].includes(f)) setFocus(f as HotId);
    if (q.get("night") === "1") setNight(true);
    try {
      if (sessionStorage.getItem("door_seen")) setDoorOpen(true); // same session: straight in
      if (localStorage.getItem("room_night") === "1") setNight(true);
    } catch {
      /* ignore */
    }
  }, []);

  // loader: counts up on a clock that slows near 92 until the scene is ready, then runs to 100
  useEffect(() => {
    const t = window.setTimeout(() => setMinDone(true), 1500);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (progress >= 100) return;
    const id = window.setInterval(() => {
      setProgress((p) => (ready ? Math.min(100, p + 5) : Math.min(92, p + Math.max(0.3, (92 - p) * 0.05))));
    }, 60);
    return () => window.clearInterval(id);
  }, [ready, progress]);

  // stop rendering frames in a hidden tab
  useEffect(() => {
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Esc leaves a focused object
  useEffect(() => {
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [focus]);

  const openDoor = useCallback(() => {
    setDoorOpen(true);
    try {
      sessionStorage.setItem("door_seen", "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleNight = () => {
    setNight((n) => {
      try {
        localStorage.setItem("room_night", n ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !n;
    });
  };

  return (
    <div className={`room_root ${night ? "is-night" : ""}`}>
      <div className="room_canvas">
        <Room running={visible} night={night} entered={entered} focus={focus} onHot={setFocus} onReady={() => setReady(true)} />
      </div>

      <Door open={doorOpen} onOpen={openDoor} />
      {!doorOpen && (
        <button type="button" className="pillbtn door_skip" onClick={openDoor}>
          Skip →
        </button>
      )}

      {entered && (
        <div className="room_ui tr">
          <button type="button" className="round" onClick={toggleNight} aria-label={night ? "Switch to day" : "Switch to night"} aria-pressed={night} title={night ? "Day" : "Night (lights off, ON AIR)"}>
            {night ? "☀" : "☾"}
          </button>
        </div>
      )}

      {entered && !focus && <p className="room_hint">drag to look around · click objects</p>}

      {focus && focus !== "board" && (
        <button type="button" className="pillbtn room_back" onClick={() => setFocus(null)}>
          ← Back to the room
        </button>
      )}

      {focus === "work" && <WorkPanel onSwitch={onSwitch} />}
      {focus === "about" && <AboutPanel onSwitch={onSwitch} />}
      {focus === "experience" && <ExperiencePanel onSwitch={onSwitch} />}
      {focus === "call" && <CallDialog onClose={() => setFocus(null)} />}
      {focus === "tasks" && <TasksPanel onClose={() => setFocus(null)} />}
      {focus === "board" && <Whiteboard onExit={() => setFocus(null)} />}

      <div className={`room_loader ${loaded ? "done" : ""}`} aria-hidden={loaded} role="status">
        <div>
          <b>{Math.floor(progress)}</b>
          <small>Loading the room</small>
        </div>
      </div>
    </div>
  );
}
