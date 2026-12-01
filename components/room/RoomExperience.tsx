"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { HotId, StationId } from "../three/Room";
import { stopMusic, toggleMusic } from "../three/room/audio";
import { FONT_LOADS } from "../three/room/langs";
import { getSnake } from "../three/room/snake";
import Door from "./Door";
import { AboutPanel, CallDialog, ExperiencePanel, TasksPanel, WorkPanel } from "./Panels";
import Whiteboard from "./Whiteboard";

const Room = dynamic(() => import("../three/Room"), { ssr: false });

type Props = { onSwitch: (view: "classic", hash?: string) => void };

/** Objects that zoom the camera in and make the visitor walk over (the rest are instant toggles). */
const FOCUS_IDS: HotId[] = ["work", "about", "experience", "call", "tasks", "board", "game", "sofa"];
const STATION_FOR: Record<string, StationId> = { work: "work", about: "about", experience: "experience", call: "call", tasks: "tasks", board: "board", game: "game", sofa: "sofa" };

/** Snake HUD: live score, a start button and an on-screen d-pad for touch screens. */
function GameOverlay() {
  const [snap, setSnap] = useState({ score: 0, best: 0, state: "idle" as string });
  useEffect(() => {
    const g = getSnake();
    const id = window.setInterval(() => setSnap({ score: g.score, best: g.best, state: g.state }), 150);
    return () => window.clearInterval(id);
  }, []);
  const g = getSnake();
  return (
    <>
      <aside className="panel game_panel" aria-label="Snake">
        <p className="eyebrow">Arcade monitor</p>
        <h3>Snake</h3>
        <p>
          Steer with the <b>arrow keys</b> or <b>W A S D</b>. Eat the red apples, don&apos;t hit the walls or yourself. Watch the keycaps on the desk — they press as you play.
        </p>
        <div className="game_stats">
          <div>
            <small>Score</small>
            <b>{snap.score}</b>
          </div>
          <div>
            <small>Best</small>
            <b>{snap.best}</b>
          </div>
        </div>
        <button type="button" className="pillbtn" style={{ marginTop: 16 }} onClick={() => g.start()}>
          {snap.state === "playing" ? "Restart" : snap.state === "over" ? "Play again" : "Start game"} (Space)
        </button>
      </aside>
      <div className="dpad" aria-label="On-screen controls">
        <button type="button" aria-label="Up" onClick={() => g.turn("up")}>▲</button>
        <button type="button" aria-label="Left" onClick={() => g.turn("left")}>◀</button>
        <button type="button" aria-label="Down" onClick={() => g.turn("down")}>▼</button>
        <button type="button" aria-label="Right" onClick={() => g.turn("right")}>▶</button>
        <button type="button" className="dpad_start" aria-label="Start game" onClick={() => g.start()}>
          {snap.state === "playing" ? "↺" : "▶ Start"}
        </button>
      </div>
    </>
  );
}

/**
 * Full-screen 3D room: loader → closed door (knock twice) → the visitor walks in through the door →
 * click objects: he walks over and the camera zooms in (monitor, arcade screen, bookshelf, certificate, phone,
 * notebook, whiteboard, sofa) or toggles them (lamps, speakers). Day/night + sound buttons on the top right.
 */
export default function RoomExperience({ onSwitch }: Props) {
  const [ready, setReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [minDone, setMinDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const [doorOpen, setDoorOpen] = useState(false);
  const [focus, setFocus] = useState<HotId | null>(null);
  const [station, setStation] = useState<StationId>("home");
  const [night, setNight] = useState(false);
  const [lamps, setLamps] = useState({ desk: false, floor: false });
  const [music, setMusic] = useState(false);
  const [visible, setVisible] = useState(true);

  const entered = doorOpen && ready;
  const loaded = ready && minDone && progress >= 100;

  // remembered preferences + deep links
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // ?door=open skips the entrance, ?focus=<id> jumps to an object, ?night=1 starts at night
    if (q.get("door") === "open" || q.get("focus")) setDoorOpen(true);
    const f = q.get("focus") as HotId | null;
    if (f && FOCUS_IDS.includes(f)) {
      setFocus(f);
      setStation(STATION_FOR[f]);
    }
    let nightOn = q.get("night") === "1";
    try {
      if (sessionStorage.getItem("door_seen")) setDoorOpen(true); // same session: straight in
      if (localStorage.getItem("room_night") === "1") nightOn = true;
    } catch {
      /* ignore */
    }
    if (nightOn) {
      setNight(true);
      setLamps({ desk: true, floor: true });
    }
  }, []);

  // draw the multilingual textures only after their fonts exist (3 s cap so a blocked font host can't hang the room)
  useEffect(() => {
    const loads = Promise.all(FONT_LOADS.map(([f, t]) => document.fonts.load(f, t).catch(() => []))).then(() => undefined);
    const cap = new Promise<void>((r) => window.setTimeout(r, 3000));
    void Promise.race([loads, cap]).then(() => setFontsReady(true));
  }, []);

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

  useEffect(() => {
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // leaving the room silences the speakers
  useEffect(() => () => stopMusic(), []);

  const closeFocus = useCallback(() => {
    setFocus(null);
    setStation("home");
  }, []);

  useEffect(() => {
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeFocus();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [focus, closeFocus]);

  const openDoor = useCallback(() => {
    setDoorOpen(true);
    try {
      sessionStorage.setItem("door_seen", "1");
    } catch {
      /* ignore */
    }
  }, []);

  const onHot = useCallback((id: HotId) => {
    if (id === "music") {
      setMusic(toggleMusic());
      setStation("music");
    } else if (id === "lampDesk") {
      setLamps((l) => ({ ...l, desk: !l.desk }));
      setStation("lampDesk");
    } else if (id === "lampFloor") {
      setLamps((l) => ({ ...l, floor: !l.floor }));
      setStation("lampFloor");
    } else {
      setFocus(id);
      setStation(STATION_FOR[id] ?? "home");
    }
  }, []);

  const toggleNight = () => {
    setNight((n) => {
      const next = !n;
      try {
        localStorage.setItem("room_night", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      setLamps({ desk: next, floor: next }); // evening: lamps on, morning: off
      return next;
    });
  };

  const toggleSound = () => setMusic(toggleMusic());

  return (
    <div className={`room_root ${night ? "is-night" : ""}`}>
      <div className="room_canvas">
        {fontsReady && (
          <Room running={visible} night={night} entered={entered} focus={focus} station={station} lamps={lamps} onHot={onHot} onReady={() => setReady(true)} />
        )}
      </div>

      <Door open={doorOpen} onOpen={openDoor} />
      {!doorOpen && (
        <button type="button" className="pillbtn door_skip" onClick={openDoor}>
          Skip →
        </button>
      )}

      {entered && (
        <div className="room_ui tr">
          <button type="button" className="round" onClick={toggleSound} aria-label={music ? "Stop the music" : "Play lo-fi music"} aria-pressed={music} title={music ? "Music on" : "Music off (or click the desk speakers)"}>
            {music ? "♪" : "🔇"}
          </button>
          <button type="button" className="round" onClick={toggleNight} aria-label={night ? "Switch to day" : "Switch to night"} aria-pressed={night} title={night ? "Day" : "Night (lamps on, ON AIR)"}>
            {night ? "☀" : "☾"}
          </button>
        </div>
      )}

      {entered && !focus && <p className="room_hint">drag to look around · click anything — he&apos;ll walk over</p>}

      {focus && focus !== "board" && (
        <button type="button" className="pillbtn room_back" onClick={closeFocus}>
          ← Back to the room
        </button>
      )}

      {focus === "work" && <WorkPanel onSwitch={onSwitch} />}
      {focus === "about" && <AboutPanel onSwitch={onSwitch} />}
      {focus === "experience" && <ExperiencePanel onSwitch={onSwitch} />}
      {focus === "call" && <CallDialog onClose={closeFocus} />}
      {focus === "tasks" && <TasksPanel onClose={closeFocus} />}
      {focus === "board" && <Whiteboard onExit={closeFocus} />}
      {focus === "game" && <GameOverlay />}

      <div className={`room_loader ${loaded ? "done" : ""}`} aria-hidden={loaded} role="status">
        <div>
          <b>{Math.floor(progress)}</b>
          <small>Loading the room</small>
        </div>
      </div>
    </div>
  );
}
