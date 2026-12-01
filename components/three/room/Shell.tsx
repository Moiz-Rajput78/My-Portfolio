"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Box, Cyl, RBox, Sphere, useRoom, type Vec3 } from "./kit";
import { clockFace, fabricTexture, floorTextures, labelTexture, plasterTextures, viewTexture } from "./textures";

/* Room (metres): x ∈ [-2.8, 2.8], z ∈ [-2.4, 2.4], height 2.7. Back wall at z=-2.4, left wall at x=-2.8. */
export const ROOM = { x0: -2.8, x1: 2.8, z0: -2.4, z1: 2.4, h: 2.7 };
const T = 0.12; // wall thickness

function Wall({ p, s, color, repeat }: { p: Vec3; s: Vec3; color: string; repeat: [number, number] }) {
  const { map, bump } = plasterTextures(repeat, "#f3f1ea");
  return (
    <mesh position={p} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} map={map} bumpMap={bump} bumpScale={0.6} roughness={0.95} />
    </mesh>
  );
}

function Floor() {
  const { map, bump } = floorTextures([2.8, 4.8]);
  return (
    <group>
      <mesh position={[0, -0.075, 0]} receiveShadow>
        <boxGeometry args={[5.6, 0.15, 4.8]} />
        <meshStandardMaterial color="#6b4a2e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.6, 4.8]} />
        <meshStandardMaterial map={map} bumpMap={bump} bumpScale={1.2} roughness={0.5} envMapIntensity={0.7} />
      </mesh>
    </group>
  );
}

/** Window with frame, outdoor view (day/night crossfade), sill, curtains and a half-lowered blind. */
function Window() {
  const { night } = useRoom();
  const day = useRef<THREE.MeshBasicMaterial>(null);
  const nit = useRef<THREE.MeshBasicMaterial>(null);
  const dayT = viewTexture(false);
  const nightT = viewTexture(true);
  const lin = fabricTexture("linen", "#e6dcc8", [3, 6]);

  // pleated curtain panel: a plane with sinusoidal depth
  const curtain = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.42, 2.3, 28, 4);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin((x / 0.42) * Math.PI * 7) * 0.035);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(() => {
    if (day.current) day.current.opacity = 1;
    if (nit.current) nit.current.opacity = night.current;
  });

  const W = 1.3,
    H = 1.25,
    cx = 1.45,
    cy = 1.575,
    z = -2.46;
  return (
    <group>
      {/* outdoor */}
      {/* kept inside the wall's footprint (x ≤ 2.8) so it is only ever seen through the window */}
      <mesh position={[1.3, 1.62, -2.75]}>
        <planeGeometry args={[2.2, 1.95]} />
        <meshBasicMaterial ref={day} map={dayT} toneMapped={false} />
      </mesh>
      <mesh position={[1.3, 1.62, -2.74]}>
        <planeGeometry args={[2.2, 1.95]} />
        <meshBasicMaterial ref={nit} map={nightT} transparent opacity={0} toneMapped={false} />
      </mesh>

      {/* frame */}
      {[
        [cx, cy + H / 2 - 0.025, W + 0.1, 0.06],
        [cx, cy - H / 2 + 0.025, W + 0.1, 0.06],
      ].map(([x, y, w, h], i) => (
        <RBox key={i} p={[x, y, z + 0.01]} s={[w, h, 0.1]} c="#f4f2ec" rough={0.45} r={0.004} />
      ))}
      {[cx - W / 2 - 0.02, cx + W / 2 + 0.02].map((x, i) => (
        <RBox key={i} p={[x, cy, z + 0.01]} s={[0.06, H, 0.1]} c="#f4f2ec" rough={0.45} r={0.004} />
      ))}
      <RBox p={[cx, cy, z + 0.02]} s={[0.035, H - 0.05, 0.06]} c="#f4f2ec" rough={0.45} r={0.004} />
      <RBox p={[cx, cy, z + 0.02]} s={[W - 0.05, 0.035, 0.06]} c="#f4f2ec" rough={0.45} r={0.004} />
      {/* glass */}
      <mesh position={[cx, cy, z + 0.03]}>
        <planeGeometry args={[W, H]} />
        <meshPhysicalMaterial color="#cfe7f5" transparent opacity={0.1} roughness={0.04} metalness={0} envMapIntensity={1.6} />
      </mesh>
      {/* sill */}
      <RBox p={[cx, 0.965, z + 0.12]} s={[W + 0.2, 0.04, 0.26]} c="#f6f4ee" rough={0.4} r={0.008} />
      {/* handle */}
      <RBox p={[cx + 0.04, cy - 0.05, z + 0.07]} s={[0.012, 0.1, 0.02]} c="#b9b9b9" metal={0.9} rough={0.3} r={0.004} />

      {/* roller blind, a third lowered */}
      <Box p={[cx, 2.12, z + 0.08]} s={[W - 0.04, 0.4, 0.008]} c="#ece6d6" rough={0.9} />
      <Cyl p={[cx, 2.33, z + 0.085]} r={0.018} h={W - 0.02} rot={[0, 0, Math.PI / 2]} c="#d9d4c6" rough={0.6} seg={12} />
      <RBox p={[cx, 1.92, z + 0.085]} s={[0.1, 0.015, 0.015]} c="#bdb7a8" r={0.004} />

      {/* curtain rod + finials */}
      <Cyl p={[cx, 2.42, -2.31]} r={0.012} h={1.9} rot={[0, 0, Math.PI / 2]} c="#2a2a2a" metal={0.8} rough={0.35} seg={12} />
      <Sphere p={[cx - 0.96, 2.42, -2.31]} r={0.03} c="#2a2a2a" metal={0.8} rough={0.35} seg={12} />
      <Sphere p={[cx + 0.96, 2.42, -2.31]} r={0.03} c="#2a2a2a" metal={0.8} rough={0.35} seg={12} />
      {[cx - 0.74, cx + 0.74].map((x, i) => (
        <mesh key={i} geometry={curtain} position={[x, 1.25, -2.28]} castShadow receiveShadow>
          <meshStandardMaterial color="#e8dec9" map={lin} roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The door swings into the room on its hinges when the visitor arrives, and closes behind him.
 * Behind it there is a lit hallway so you can see him walk up to the door.
 */
function Door() {
  const { entered } = useRoom();
  const hinge = useRef<THREE.Group>(null);
  const hall = useRef<THREE.Group>(null);
  const t0 = useRef<number | null>(null);
  const ang = useRef(0);
  const z = 1.4,
    x = -2.82;
  const wood = "#ddd7c9";

  useFrame(({ clock }, dt) => {
    const now = clock.getElapsedTime();
    if (entered && t0.current === null) t0.current = now;
    const el = t0.current === null ? -1 : now - t0.current;
    const target = el >= 0 && el < 5.4 ? 1.55 : 0; // open for the walk-in, then shut
    ang.current += (target - ang.current) * Math.min(1, dt * 3.2);
    if (hinge.current) hinge.current.rotation.y = ang.current;
    if (hall.current) hall.current.visible = ang.current > 0.04; // the hallway only exists while the door is open
  });

  return (
    <group>
      {/* hallway behind the door */}
      <group ref={hall} visible={false}>
        <mesh position={[-3.5, 0.002, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.4, 1.2]} />
          <meshStandardMaterial color="#6b5a45" roughness={0.7} />
        </mesh>
        <mesh position={[-4.2, 1.0, z]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.2, 2.0]} />
          <meshStandardMaterial color="#5b4f40" roughness={0.95} />
        </mesh>
        <pointLight position={[-3.5, 2.0, z]} intensity={1.6} distance={4} color="#ffd9a8" />
      </group>

      {/* casing */}
      <RBox p={[x + 0.03, 1.03, z - 0.5]} s={[0.05, 2.1, 0.08]} c="#f4f2ec" rough={0.45} r={0.004} />
      <RBox p={[x + 0.03, 1.03, z + 0.5]} s={[0.05, 2.1, 0.08]} c="#f4f2ec" rough={0.45} r={0.004} />
      <RBox p={[x + 0.03, 2.08, z]} s={[0.05, 0.08, 1.08]} c="#f4f2ec" rough={0.45} r={0.004} />

      {/* leaf pivots about its back edge */}
      <group ref={hinge} position={[x, 0, z - 0.43]}>
        <RBox p={[0, 1.0, 0.43]} s={[0.045, 2.04, 0.86]} c={wood} rough={0.55} r={0.004} />
        {[
          [1.55, 0.68, 0.62],
          [0.55, 0.62, 0.62],
        ].map(([y, h, w], i) => (
          <group key={i}>
            <RBox p={[0.03, y, 0.43]} s={[0.012, h, w]} c="#d3cdbd" rough={0.55} r={0.003} />
            <RBox p={[-0.03, y, 0.43]} s={[0.012, h, w]} c="#d3cdbd" rough={0.55} r={0.003} />
          </group>
        ))}
        <Cyl p={[0.045, 1.02, 0.79]} r={0.03} h={0.012} rot={[0, 0, Math.PI / 2]} c="#b99a4b" metal={0.95} rough={0.3} seg={20} />
        <RBox p={[0.09, 1.02, 0.74]} s={[0.075, 0.016, 0.1]} c="#b99a4b" metal={0.95} rough={0.28} r={0.006} />
        {[0.25, 1.0, 1.75].map((y) => (
          <Cyl key={y} p={[0.025, y, -0.005]} r={0.012} h={0.1} c="#b99a4b" metal={0.95} rough={0.3} seg={10} />
        ))}
      </group>
    </group>
  );
}

/** Warm fairy lights draped along the top of the back wall; glow stronger at night. */
function StringLights() {
  const { night } = useRoom();
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const pts = useMemo(() => {
    const a: Vec3[] = [];
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      a.push([-2.7 + t * 3.3, 2.55 - Math.sin(t * Math.PI * 3) * 0.06 - Math.sin(t * Math.PI) * 0.1, -2.36]);
    }
    return a;
  }, []);
  const tube = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 80, 0.004, 5, false), [pts]);

  useFrame(() => {
    if (mat.current) mat.current.emissiveIntensity = 0.9 + night.current * 3.2;
  });
  return (
    <group>
      <mesh geometry={tube}>
        <meshStandardMaterial color="#1c1c1c" roughness={0.6} />
      </mesh>
      {pts.map((p, i) => (
        <mesh key={i} position={[p[0], p[1] - 0.025, p[2]]}>
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshStandardMaterial ref={i === 0 ? mat : undefined} color="#fff3d2" emissive="#ffc46b" emissiveIntensity={1} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function WallClock() {
  const hRef = useRef<THREE.Mesh>(null);
  const mRef = useRef<THREE.Mesh>(null);
  const sRef = useRef<THREE.Mesh>(null);
  const face = clockFace();

  useFrame(() => {
    const d = new Date();
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    if (hRef.current) hRef.current.rotation.z = -(h / 12) * Math.PI * 2;
    if (mRef.current) mRef.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (sRef.current) sRef.current.rotation.z = -(s / 60) * Math.PI * 2;
  });

  return (
    <group position={[0.4, 2.2, -2.39]}>
      <Cyl p={[0, 0, 0.012]} r={0.165} h={0.025} rot={[Math.PI / 2, 0, 0]} c="#1b1b1b" rough={0.4} seg={40} />
      <mesh position={[0, 0, 0.026]}>
        <circleGeometry args={[0.145, 48]} />
        <meshStandardMaterial map={face} roughness={0.6} />
      </mesh>
      <group position={[0, 0, 0.032]}>
        <mesh ref={hRef} position={[0, 0, 0]}>
          <boxGeometry args={[0.012, 0.075, 0.003]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh ref={mRef} position={[0, 0, 0.003]}>
          <boxGeometry args={[0.008, 0.11, 0.003]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh ref={sRef} position={[0, 0, 0.006]}>
          <boxGeometry args={[0.003, 0.125, 0.002]} />
          <meshStandardMaterial color="#d33" />
        </mesh>
      </group>
    </group>
  );
}

function OnAirSign() {
  const { night } = useRoom();
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const tex = labelTexture("ON AIR", "#ff3b3b", "#1a0505");
  useFrame(() => {
    if (mat.current) mat.current.emissiveIntensity = 0.05 + night.current * 2.2;
  });
  return (
    <group position={[-2.75, 2.1, 0.42]} rotation={[0, Math.PI / 2, 0]}>
      <RBox p={[0, 0, 0]} s={[0.5, 0.2, 0.04]} c="#141414" rough={0.4} r={0.01} />
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.46, 0.17]} />
        <meshStandardMaterial ref={mat} map={tex} emissiveMap={tex} emissive="#ff3b3b" emissiveIntensity={0.05} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function Shell() {
  return (
    <group>
      <Floor />

      {/* back wall (z = -2.4) with a window opening x 0.8–2.1, y 0.95–2.2 */}
      <Wall p={[-1.03, 1.35, -2.46]} s={[3.66, 2.7, T]} color="#ebe4d4" repeat={[2, 1.5]} />
      <Wall p={[2.45, 1.35, -2.46]} s={[0.7, 2.7, T]} color="#ebe4d4" repeat={[0.5, 1.5]} />
      <Wall p={[1.45, 0.475, -2.46]} s={[1.3, 0.95, T]} color="#ebe4d4" repeat={[1, 0.6]} />
      <Wall p={[1.45, 2.45, -2.46]} s={[1.3, 0.5, T]} color="#ebe4d4" repeat={[1, 0.4]} />

      {/* left wall (x = -2.8) with a door opening z 0.95–1.85 */}
      <Wall p={[-2.86, 1.35, -0.755]} s={[T, 2.7, 3.41]} color="#a9bba9" repeat={[2, 1.5]} />
      <Wall p={[-2.86, 1.35, 2.125]} s={[T, 2.7, 0.55]} color="#a9bba9" repeat={[0.4, 1.5]} />
      <Wall p={[-2.86, 2.375, 1.4]} s={[T, 0.65, 0.9]} color="#a9bba9" repeat={[0.6, 0.5]} />

      {/* skirting */}
      <RBox p={[-1.03, 0.07, -2.385]} s={[3.64, 0.14, 0.025]} c="#f6f4ee" rough={0.45} r={0.004} recv />
      <RBox p={[2.45, 0.07, -2.385]} s={[0.68, 0.14, 0.025]} c="#f6f4ee" rough={0.45} r={0.004} />
      <RBox p={[-2.785, 0.07, -0.755]} s={[0.025, 0.14, 3.4]} c="#f6f4ee" rough={0.45} r={0.004} />
      <RBox p={[-2.785, 0.07, 2.125]} s={[0.025, 0.14, 0.5]} c="#f6f4ee" rough={0.45} r={0.004} />

      <Window />
      <Door />
      <StringLights />
      <WallClock />
      <OnAirSign />

      {/* outlet + switch */}
      <RBox p={[0.4, 0.3, -2.388]} s={[0.08, 0.08, 0.012]} c="#f4f2ec" rough={0.5} r={0.006} />
      <RBox p={[-2.788, 1.2, 0.72]} s={[0.012, 0.085, 0.055]} c="#f4f2ec" rough={0.5} r={0.006} />
      <Box p={[-2.78, 1.2, 0.72]} s={[0.006, 0.03, 0.018]} c="#cfcabd" />
    </group>
  );
}
