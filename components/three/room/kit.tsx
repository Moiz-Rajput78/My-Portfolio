"use client";

import { Html, RoundedBox } from "@react-three/drei";
import { createContext, useContext, useEffect, useState, type MutableRefObject, type ReactNode } from "react";
import * as THREE from "three";

/** Objects you can click. The first group zooms the camera in; "music" and the lamps are instant toggles. */
export type HotId = "work" | "about" | "experience" | "call" | "tasks" | "board" | "game" | "sofa" | "music" | "lampDesk" | "lampFloor";
export type Vec3 = [number, number, number];

/** Shared scene state: clickable?, click handler, eased 0=day…1=night, lamp switches, game-screen flag, door state. */
type Ctx = {
  enabled: boolean;
  onHot: (id: HotId) => void;
  night: MutableRefObject<number>;
  lamps: MutableRefObject<{ desk: boolean; floor: boolean }>;
  /** true while the camera is at the arcade monitor, so it shows the game instead of the terminal */
  gameOn: MutableRefObject<boolean>;
  /** true once the visitor has come in — drives the door opening */
  entered: boolean;
};
export const RoomCtx = createContext<Ctx | null>(null);
export const useRoom = () => {
  const c = useContext(RoomCtx);
  if (!c) throw new Error("RoomCtx missing");
  return c;
};

export const LIME = "#d0ff3e";

/** Clickable object: pointer cursor + floating label on hover; runs onHot(id). */
export function Hot({ id, label, labelPos, children }: { id: HotId; label: string; labelPos: Vec3; children: ReactNode }) {
  const { enabled, onHot } = useRoom();
  const [hover, setHover] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hover && enabled ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover, enabled]);

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
      onClick={(e) => {
        e.stopPropagation();
        if (enabled) onHot(id);
      }}
    >
      {children}
      {hover && enabled && (
        <Html position={labelPos} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div
            style={{
              whiteSpace: "nowrap",
              borderRadius: 99,
              background: LIME,
              color: "#121212",
              padding: "7px 14px",
              font: "700 12px Figtree, system-ui, sans-serif",
              boxShadow: "0 6px 20px rgba(0,0,0,.4)",
            }}
          >
            {label} ↗
          </div>
        </Html>
      )}
    </group>
  );
}

type MatProps = {
  c?: string;
  rough?: number;
  metal?: number;
  map?: THREE.Texture | null;
  bump?: THREE.Texture | null;
  bumpScale?: number;
  emissive?: string;
  ei?: number;
  opacity?: number;
  side?: THREE.Side;
  env?: number;
};

export function Mat({ c = "#888", rough = 0.7, metal = 0, map, bump, bumpScale = 1, emissive, ei = 0, opacity = 1, side, env = 1 }: MatProps) {
  return (
    <meshStandardMaterial
      color={c}
      roughness={rough}
      metalness={metal}
      map={map ?? undefined}
      bumpMap={bump ?? undefined}
      bumpScale={bumpScale}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={ei}
      transparent={opacity < 1}
      opacity={opacity}
      side={side}
      envMapIntensity={env}
    />
  );
}

type BoxProps = MatProps & { p: Vec3; s: Vec3; r?: number; rot?: Vec3; shadow?: boolean; recv?: boolean };

/** Rounded (bevelled) box — bevels catch highlights, which is most of what makes props read as real. */
export function RBox({ p, s, r = 0.006, rot, shadow = true, recv = true, ...m }: BoxProps) {
  const rad = Math.min(r, Math.min(s[0], s[1], s[2]) / 2 - 0.0005);
  return (
    <RoundedBox args={s} radius={Math.max(0.0005, rad)} smoothness={3} position={p} rotation={rot} castShadow={shadow} receiveShadow={recv}>
      <Mat {...m} />
    </RoundedBox>
  );
}

/** Plain box (cheap) for things too small/many to bevel. */
export function Box({ p, s, rot, shadow = true, recv = true, ...m }: Omit<BoxProps, "r">) {
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow={recv}>
      <boxGeometry args={s} />
      <Mat {...m} />
    </mesh>
  );
}

type CylProps = MatProps & { p: Vec3; r: number | [number, number]; h: number; rot?: Vec3; seg?: number; shadow?: boolean; open?: boolean };

export function Cyl({ p, r, h, rot, seg = 28, shadow = true, open = false, ...m }: CylProps) {
  const [rt, rb] = Array.isArray(r) ? r : [r, r];
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[rt, rb, h, seg, 1, open]} />
      <Mat {...m} />
    </mesh>
  );
}

export function Sphere({ p, r, scale, seg = 24, shadow = true, ...m }: MatProps & { p: Vec3; r: number; scale?: Vec3; seg?: number; shadow?: boolean }) {
  return (
    <mesh position={p} scale={scale} castShadow={shadow} receiveShadow>
      <sphereGeometry args={[r, seg, seg]} />
      <Mat {...m} />
    </mesh>
  );
}

/** Deterministic pseudo-random for repeatable layouts. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
