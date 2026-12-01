"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { blip, keyClick } from "./room/audio";
import Avatar from "./room/Avatar";
import DeskSetup from "./room/Desk";
import { BigPlant, Bookshelf, Chair, CoffeeTable, Doormat, Easel, FloorLamp, LanguageArt, Rug, SideTable, Sofa, TrashBin } from "./room/Furniture";
import { pressed } from "./room/input";
import { RoomCtx, type HotId, type Vec3 } from "./room/kit";
import type { StationId } from "./room/nav";
import Shell from "./room/Shell";
import { getSnake } from "./room/snake";

export type { HotId } from "./room/kit";
export type { StationId } from "./room/nav";

/** Camera poses in metres: where the camera sits and what it looks at, per object (and the overview). */
const HOME: { pos: Vec3; target: Vec3 } = { pos: [6.3, 4.4, 6.5], target: [0, 0.95, 0] };
const FAR: Vec3 = [12.5, 8.5, 13.5];
const POSES: Partial<Record<HotId, { pos: Vec3; target: Vec3 }>> = {
  work: { pos: [-0.75, 1.45, -0.85], target: [-0.75, 1.1, -2.2] },
  game: { pos: [-0.62, 1.22, -1.05], target: [-0.2, 1.08, -2.12] },
  about: { pos: [0.4, 1.25, 1.5], target: [-2.3, 1.05, -1.1] },
  experience: { pos: [0.9, 1.6, -0.85], target: [1.0, 1.55, -2.4] },
  call: { pos: [3.5, 1.5, 1.3], target: [2.2, 0.5, -0.4] },
  tasks: { pos: [0.1, 1.45, -0.85], target: [-0.4, 0.76, -1.78] },
  board: { pos: [0.3, 1.55, 3.9], target: [-1.6, 1.2, 1.9] },
  sofa: { pos: [2.6, 1.55, 1.5], target: [1.3, 0.75, -1.8] },
};

type NightRef = React.MutableRefObject<number>; // 0 = day … 1 = night (eased)

function Lights({ night }: { night: NightRef }) {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const win = useRef<THREE.PointLight>(null);
  const dayCol = useMemo(() => new THREE.Color("#fff1dc"), []);
  const nightCol = useMemo(() => new THREE.Color("#6f86d6"), []);
  const { scene } = useThree();

  useFrame(() => {
    const n = night.current;
    if (hemi.current) hemi.current.intensity = 0.55 - n * 0.42;
    if (sun.current) {
      sun.current.intensity = 2.4 - n * 2.15;
      sun.current.color.copy(dayCol).lerp(nightCol, n);
    }
    if (win.current) win.current.intensity = 3.2 - n * 2.4;
    scene.environmentIntensity = 0.55 - n * 0.4;
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#fff6e8", "#7a6650", 0.55]} />
      <directionalLight
        ref={sun}
        position={[4.2, 6.5, 4.6]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4.2}
        shadow-camera-right={4.2}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-4.2}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />
      <pointLight ref={win} position={[1.45, 1.8, -1.7]} intensity={3.2} distance={4.5} color="#cfe3ff" />
    </>
  );
}

/** Procedural studio reflections (no HDR download): soft boxes + a window light. */
function Env() {
  return (
    <Environment resolution={128} background={false}>
      <Lightformer form="rect" intensity={2.2} color="#fff0dc" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
      <Lightformer form="rect" intensity={3} color="#cfe3ff" position={[1.5, 2, -6]} scale={[4, 3, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#ffd9b0" position={[7, 2.5, 3]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={0.6} color="#ffffff" position={[-6, 3, 4]} rotation-y={Math.PI / 2} scale={3} />
    </Environment>
  );
}

/**
 * Moves the camera: holds far away until `entered` (door opened) → walks in to the overview →
 * glides to an object's pose while it is focused → glides back. OrbitControls only runs in the free overview.
 */
function Rig({ entered, focus }: { entered: boolean; focus: HotId | null }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void; enabled: boolean } | null;
  const mode = useRef<"hold" | "move" | "still" | "free">("hold");
  const goal = useRef({ pos: new THREE.Vector3(...FAR), target: new THREE.Vector3(...HOME.target) });
  const first = useRef(true);

  useEffect(() => {
    if (!entered) return;
    const pose = (focus && POSES[focus]) || HOME;
    const isHome = pose === HOME;
    goal.current.pos.set(...pose.pos);
    goal.current.target.set(...pose.target);
    mode.current = "move";
    (goal.current as { home?: boolean }).home = isHome;
    if (controls) controls.enabled = false;
  }, [entered, focus, controls]);

  useFrame((_, dt) => {
    if (first.current) {
      first.current = false;
      camera.position.set(...FAR);
      camera.lookAt(...HOME.target);
    }
    if (mode.current === "hold") {
      camera.lookAt(...HOME.target);
      return;
    }
    if (mode.current === "move" && controls) {
      const k = 1 - Math.pow(0.0015, Math.min(dt, 0.1)); // frame-rate independent ease
      camera.position.lerp(goal.current.pos, k);
      controls.target.lerp(goal.current.target, k);
      camera.lookAt(controls.target);
      const done = camera.position.distanceTo(goal.current.pos) < 0.015 && controls.target.distanceTo(goal.current.target) < 0.015;
      if (done) {
        camera.position.copy(goal.current.pos);
        controls.target.copy(goal.current.target);
        if ((goal.current as { home?: boolean }).home) {
          controls.enabled = true;
          controls.update();
          mode.current = "free";
        } else {
          mode.current = "still";
          camera.lookAt(controls.target);
        }
      }
    }
  });

  return null;
}

/** Eases the 0..1 "night" value toward the requested state. */
function NightClock({ night, value }: { night: NightRef; value: boolean }) {
  useFrame((_, dt) => {
    const t = value ? 1 : 0;
    night.current += (t - night.current) * Math.min(1, dt * 3);
    if (Math.abs(t - night.current) < 0.002) night.current = t;
  });
  return null;
}

/** Plays a blip when Snake scores or ends. */
function GameSfx() {
  const last = useRef({ score: 0, state: "idle" as string });
  useFrame(() => {
    const g = getSnake();
    if (g.score > last.current.score) blip(880, 0.08);
    if (g.state === "over" && last.current.state === "playing") blip(160, 0.35);
    last.current = { score: g.score, state: g.state };
  });
  return null;
}

type Props = {
  running: boolean;
  night: boolean;
  entered: boolean;
  focus: HotId | null;
  /** where the visitor walks to */
  station: StationId;
  lamps: { desk: boolean; floor: boolean };
  onHot: (id: HotId) => void;
  onReady?: () => void;
};

export default function Room({ running, night, entered, focus, station, lamps, onHot, onReady }: Props) {
  const nightRef = useRef(0);
  const lampsRef = useRef(lamps);
  const gameOn = useRef(false);
  const focusRef = useRef<HotId | null>(focus);
  lampsRef.current = lamps;
  gameOn.current = focus === "game";
  focusRef.current = focus;

  // weaker devices skip ambient occlusion + SMAA and render at 1× pixel ratio
  const lite = typeof navigator !== "undefined" && (navigator.hardwareConcurrency || 8) <= 4;
  const ctx = useMemo(
    () => ({ enabled: entered && !focus, onHot, night: nightRef, lamps: lampsRef, gameOn, entered }),
    [entered, focus, onHot]
  );

  // physical keyboard: animate keycaps + click sound; steer Snake while the arcade monitor is focused
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.repeat) {
        if (focusRef.current === "game" && e.code.startsWith("Arrow")) e.preventDefault();
        return;
      }
      pressed.add(e.code);
      keyClick();
      if (focusRef.current !== "game") return;
      const g = getSnake();
      const dir = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" }[e.code] as "up" | "down" | "left" | "right" | undefined;
      if (dir) {
        e.preventDefault();
        g.turn(dir);
      } else if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        g.start();
        blip(520, 0.08);
      }
    };
    const onUp = (e: KeyboardEvent) => pressed.delete(e.code);
    const onBlur = () => pressed.clear();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <Canvas
      shadows="soft"
      dpr={lite ? 1 : [1, 1.6]}
      frameloop={running ? "always" : "never"}
      flat={!lite}
      camera={{ position: FAR, fov: typeof window !== "undefined" && window.innerWidth < 640 ? 50 : 36, near: 0.05, far: 80 }}
      gl={{ antialias: lite, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.style.touchAction = "pan-y";
        onReady?.();
      }}
      aria-hidden="true"
    >
      <color attach="background" args={["#0e0e0d"]} />
      <NightClock night={nightRef} value={night} />
      <Lights night={nightRef} />
      <Env />
      <GameSfx />

      <RoomCtx.Provider value={ctx}>
        <Shell />
        <Rug />
        <Doormat />
        <DeskSetup />
        <Chair />
        <Bookshelf />
        <Sofa />
        <CoffeeTable />
        <SideTable />
        <FloorLamp />
        <BigPlant />
        <Easel />
        <TrashBin />
        <LanguageArt />
        <Avatar station={station} focus={focus} entered={entered} />
      </RoomCtx.Provider>

      <ContactShadows position={[0, -0.152, 0]} opacity={0.65} scale={16} blur={2.6} far={1.2} resolution={512} color="#000000" />

      <OrbitControls
        makeDefault
        target={HOME.target}
        enabled={false}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.55}
        minPolarAngle={0.8}
        maxPolarAngle={1.3}
        minAzimuthAngle={0.2}
        maxAzimuthAngle={1.35}
      />
      <Rig entered={entered} focus={focus} />

      {lite ? (
        <></>
      ) : (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <N8AO aoRadius={0.55} distanceFalloff={1.2} intensity={2.6} quality="medium" />
          <Bloom intensity={0.55} luminanceThreshold={0.88} luminanceSmoothing={0.2} mipmapBlur radius={0.7} />
          <SMAA />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette eskil={false} offset={0.25} darkness={0.55} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
