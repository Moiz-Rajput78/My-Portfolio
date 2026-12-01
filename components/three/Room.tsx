"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import * as THREE from "three";

export type HotId = "work" | "about" | "experience" | "call" | "tasks" | "board";
type Vec3 = [number, number, number];

const LIME = "#d0ff3e";
const BOOK_COLORS = ["#d0ff3e", "#ff9c78", "#82c8ff", "#f28cb1", "#ffb84d", "#5edca0", "#c3a3f5", "#f4f2eb"];

/** Camera poses: where the camera sits + what it looks at for each object (and the default overview). */
const HOME: { pos: Vec3; target: Vec3 } = { pos: [8.6, 7.1, 9.6], target: [0, 0.9, 0] };
const FAR: Vec3 = [16, 10, 18];
const POSES: Record<HotId, { pos: Vec3; target: Vec3 }> = {
  work: { pos: [0.3, 2.2, 0.3], target: [0.3, 2.05, -3] },
  about: { pos: [0.8, 1.7, 2.0], target: [-3.2, 1.5, -0.5] },
  experience: { pos: [-1.6, 2.4, -0.1], target: [-1.6, 2.5, -3.4] },
  call: { pos: [3.5, 2.3, 3.7], target: [1.9, 0.6, 0.9] },
  tasks: { pos: [1.2, 2.4, -0.8], target: [0.95, 1.1, -2.45] },
  board: { pos: [0.3, 2.1, 5.9], target: [-2.7, 1.7, 3.0] },
};

/** Deterministic pseudo-random so the shelves look identical on every render. */
const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

type NightRef = MutableRefObject<number>; // 0 = day, 1 = night (eased)

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function Block({ pos, size, color, rough = 0.8, rot, emissive, intensity = 0 }: { pos: Vec3; size: Vec3; color: string; rough?: number; rot?: Vec3; emissive?: string; intensity?: number }) {
  return (
    <mesh position={pos} rotation={rot} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={rough} emissive={emissive ?? "#000000"} emissiveIntensity={intensity} />
    </mesh>
  );
}

/** Clickable object: pointer cursor, floating label on hover, runs onHot(id). */
function Hot({ id, label, labelPos, enabled, onHot, children }: { id: HotId; label: string; labelPos: Vec3; enabled: boolean; onHot: (id: HotId) => void; children: ReactNode }) {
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
          <div style={{ whiteSpace: "nowrap", borderRadius: 99, background: LIME, color: "#121212", padding: "7px 14px", font: "700 12px Figtree, system-ui, sans-serif", boxShadow: "0 6px 20px rgba(0,0,0,.4)" }}>
            {label} ↗
          </div>
        </Html>
      )}
    </group>
  );
}

function useScreenTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0e0f0c";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#1b1c17";
    g.fillRect(0, 0, c.width, 34);
    ["#ff6347", "#ffb84d", "#5edca0"].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(22 + i * 22, 17, 6, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = "#7e7d75";
    g.font = "600 14px monospace";
    g.fillText("moiz — projects.ts", 240, 22);
    const lines: [number, string, number][] = [
      [0, "const work = [", 0],
      [1, "'AI Task Bot',", 1],
      [1, "'DocMind RAG',", 2],
      [1, "'Meeting Intelligence',", 3],
      [1, "'Fruit Detection',", 1],
      [0, "];", 0],
      [0, "", 0],
      [0, "// ✦ click to open the work", 4],
    ];
    const cols = ["#f4f2eb", "#d0ff3e", "#82c8ff", "#ff9c78", "#7e7d75"];
    g.font = "500 22px monospace";
    lines.forEach(([indent, text, ci], i) => {
      g.fillStyle = cols[ci];
      g.fillText(text, 28 + indent * 28, 80 + i * 34);
    });
    g.fillStyle = "#d0ff3e";
    g.fillRect(0, c.height - 8, c.width, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
}

function useTextTexture(text: string, w = 256, h = 96, color = "#ff3b3b") {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    g.fillStyle = "#1a0505";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = color;
    g.lineWidth = 6;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = color;
    g.font = "800 46px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, w / 2, h / 2 + 3);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [text, w, h, color]);
}

/* ------------------------------------------------------------------ */
/* Furniture                                                           */
/* ------------------------------------------------------------------ */

function Desk({ enabled, onHot }: { enabled: boolean; onHot: (id: HotId) => void }) {
  const screen = useScreenTexture();
  const rgb = useRef<THREE.MeshStandardMaterial>(null);
  const core = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    rgb.current?.color.setHSL((t * 0.12) % 1, 0.9, 0.6);
    rgb.current?.emissive.setHSL((t * 0.12) % 1, 0.9, 0.5);
    if (core.current) {
      core.current.rotation.x = t * 0.5;
      core.current.rotation.y = t * 0.7;
      core.current.position.y = 3.15 + Math.sin(t * 1.4) * 0.07;
    }
  });

  return (
    <group>
      <Block pos={[-0.4, 1.05, -2.8]} size={[3.6, 0.12, 1.3]} color="#5a3f2c" rough={0.6} />
      {[
        [-2.1, -3.3],
        [-2.1, -2.3],
        [1.3, -3.3],
        [1.3, -2.3],
      ].map(([x, z], i) => (
        <Block key={i} pos={[x, 0.5, z]} size={[0.1, 1, 0.1]} color="#2a1d14" />
      ))}
      <Block pos={[0.9, 0.62, -2.8]} size={[0.8, 0.8, 1.1]} color="#4a3322" />
      <Block pos={[0.9, 0.7, -2.23]} size={[0.5, 0.05, 0.03]} color={LIME} emissive={LIME} intensity={0.4} />

      <Hot id="work" label="Projects" labelPos={[-0.4, 2.85, -3]} enabled={enabled} onHot={onHot}>
        <Block pos={[-0.4, 1.13, -3.05]} size={[0.5, 0.04, 0.3]} color="#161616" />
        <Block pos={[-0.4, 1.4, -3.08]} size={[0.1, 0.5, 0.08]} color="#161616" />
        <Block pos={[-0.4, 2.1, -3.08]} size={[1.9, 1.1, 0.08]} color="#121212" rough={0.4} />
        <mesh position={[-0.4, 2.1, -3.035]}>
          <planeGeometry args={[1.8, 1.01]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </Hot>

      <Block pos={[-0.4, 1.14, -2.45]} size={[1, 0.05, 0.32]} color="#1c1c1c" rough={0.5} />
      <mesh position={[-0.4, 1.1, -2.45]}>
        <boxGeometry args={[1.04, 0.02, 0.36]} />
        <meshStandardMaterial ref={rgb} color="#d0ff3e" emissive="#d0ff3e" emissiveIntensity={1.2} />
      </mesh>
      <Block pos={[0.5, 1.13, -2.45]} size={[0.14, 0.04, 0.22]} color="#1c1c1c" rough={0.5} />

      {/* notebook → tasks */}
      <Hot id="tasks" label="To-do notebook" labelPos={[0.95, 1.7, -2.45]} enabled={enabled} onHot={onHot}>
        <group position={[0.98, 1.135, -2.4]} rotation={[0, 0.25, 0]}>
          <Block pos={[0, 0, 0]} size={[0.42, 0.04, 0.56]} color={LIME} rough={0.9} />
          <Block pos={[0.02, 0.025, 0]} size={[0.36, 0.015, 0.5]} color="#f4f2eb" rough={1} />
          {[-0.15, -0.05, 0.05, 0.15].map((z) => (
            <Block key={z} pos={[0.02, 0.035, z]} size={[0.28, 0.003, 0.012]} color="#8a8a80" />
          ))}
          <Block pos={[0.27, 0.04, 0.1]} size={[0.02, 0.02, 0.4]} color="#ff9c78" rot={[0, 0.1, 0]} />
        </group>
      </Hot>

      <Block pos={[-1.6, 1.58, -2.85]} size={[0.5, 0.95, 0.9]} color="#151515" rough={0.4} />
      <mesh position={[-1.34, 1.58, -2.85]}>
        <boxGeometry args={[0.02, 0.8, 0.75]} />
        <meshStandardMaterial color="#1b2a30" transparent opacity={0.55} roughness={0.1} />
      </mesh>
      <mesh position={[-1.37, 1.58, -2.85]}>
        <boxGeometry args={[0.02, 0.6, 0.04]} />
        <meshStandardMaterial color="#f28cb1" emissive="#f28cb1" emissiveIntensity={1.6} />
      </mesh>

      <mesh ref={core} position={[1.7, 3.15, -2.6]}>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color={LIME} emissive={LIME} emissiveIntensity={0.9} wireframe />
      </mesh>

      <group position={[1.1, 1.11, -3.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.05, 20]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0.1, 0.72, 0.05]} rotation={[0, 0, -0.5]} castShadow>
          <coneGeometry args={[0.2, 0.28, 20, 1, true]} />
          <meshStandardMaterial color="#ff9c78" side={THREE.DoubleSide} emissive="#ff9c78" emissiveIntensity={0.4} />
        </mesh>
      </group>

      <mesh position={[-1.9, 1.2, -2.5]} castShadow>
        <cylinderGeometry args={[0.1, 0.09, 0.18, 16]} />
        <meshStandardMaterial color="#f4f2eb" />
      </mesh>
    </group>
  );
}

function Chair() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.6) * 0.28 + 0.15;
  });
  return (
    <group ref={ref} position={[-0.4, 0, -1.5]}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.46, 0.46, 0.12, 24]} />
        <meshStandardMaterial color="#ff9c78" roughness={0.7} />
      </mesh>
      <Block pos={[0, 1.25, 0.42]} size={[0.86, 0.95, 0.1]} color="#ff9c78" rough={0.7} />
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.6, 10]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 0.28, 0.06, Math.sin((i / 5) * Math.PI * 2) * 0.28]} rotation={[0, -(i / 5) * Math.PI * 2, 0]}>
          <boxGeometry args={[0.6, 0.06, 0.07]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      ))}
    </group>
  );
}

const SHELF_Y = [0.35, 1.05, 1.75, 2.45];

function Bookshelf({ enabled, onHot }: { enabled: boolean; onHot: (id: HotId) => void }) {
  const books = useMemo(() => {
    const out: { z: number; y: number; h: number; w: number; color: string }[] = [];
    SHELF_Y.forEach((y, row) => {
      let z = -0.78;
      let n = 0;
      while (z < 0.72) {
        const w = 0.07 + rand(row * 31 + n) * 0.07;
        const h = 0.4 + rand(row * 17 + n * 3) * 0.28;
        out.push({ z: z + w / 2, y: y + 0.03 + h / 2, h, w, color: BOOK_COLORS[Math.floor(rand(row * 7 + n * 5) * BOOK_COLORS.length)] });
        z += w + 0.01;
        n++;
        if (rand(row * 13 + n) > 0.86) z += 0.18;
      }
    });
    return out;
  }, []);

  return (
    <Hot id="about" label="About me" labelPos={[-3, 3.1, 0.5]} enabled={enabled} onHot={onHot}>
      <group position={[-3.28, 0, 0.5]}>
        {[-0.9, 0.9].map((z) => (
          <Block key={z} pos={[0, 1.3, z]} size={[0.6, 2.6, 0.08]} color="#7a5638" />
        ))}
        {SHELF_Y.map((y) => (
          <Block key={y} pos={[0, y, 0]} size={[0.6, 0.06, 1.88]} color="#8a6240" />
        ))}
        <Block pos={[-0.28, 1.3, 0]} size={[0.04, 2.6, 1.8]} color="#5e4129" />
        {books.map((b, i) => (
          <Block key={i} pos={[0.02, b.y, b.z]} size={[0.4, b.h, b.w]} color={b.color} rough={0.9} />
        ))}
      </group>
    </Hot>
  );
}

function Plant() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.9) * 0.025;
  });
  const leaves: [Vec3, number][] = [
    [[0, 1.0, 0], 0.34],
    [[0.18, 1.3, 0.05], 0.26],
    [[-0.2, 1.22, -0.06], 0.28],
    [[0.02, 1.55, 0.04], 0.22],
    [[0.2, 0.95, 0.18], 0.2],
    [[-0.18, 0.95, 0.16], 0.2],
  ];
  return (
    <group position={[2.85, 0, -2.75]}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.24, 0.6, 20]} />
        <meshStandardMaterial color="#e35f45" roughness={0.8} />
      </mesh>
      <group ref={ref} position={[0, 0.5, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.9, 8]} />
          <meshStandardMaterial color="#2f6b45" />
        </mesh>
        {leaves.map(([p, r], i) => (
          <mesh key={i} position={[p[0], p[1] - 0.45, p[2]]} scale={[1, 0.8, 1]} castShadow>
            <icosahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color={i % 2 ? "#5edca0" : "#3fb77c"} roughness={0.85} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function FloorLamp({ night }: { night: NightRef }) {
  const light = useRef<THREE.PointLight>(null);
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = 1.1 + night.current * 2.4;
    if (shade.current) shade.current.emissiveIntensity = 0.7 + night.current * 1.3;
  });
  return (
    <group position={[2.9, 0, -0.3]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.25, 0.28, 0.06, 20]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 2.4, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.4, 0.5, 24, 1, true]} />
        <meshStandardMaterial ref={shade} color="#fff2d6" side={THREE.DoubleSide} emissive="#ffd9a8" emissiveIntensity={0.8} />
      </mesh>
      <pointLight ref={light} position={[0, 2.4, 0]} intensity={1.2} distance={7} color="#ffd9a8" />
    </group>
  );
}

function DeskLight({ night }: { night: NightRef }) {
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = 0.9 + night.current * 2.2;
  });
  return <pointLight ref={light} position={[1.25, 1.85, -3.0]} intensity={0.9} distance={4.2} color="#ffd9a8" />;
}

function SideTable({ enabled, onHot }: { enabled: boolean; onHot: (id: HotId) => void }) {
  return (
    <Hot id="call" label="Book a call" labelPos={[1.9, 1.6, 0.9]} enabled={enabled} onHot={onHot}>
      <group position={[1.9, 0, 0.9]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.08, 28]} />
          <meshStandardMaterial color="#82c8ff" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.55, 10]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.04, 20]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <Block pos={[0.05, 0.62, 0.02]} size={[0.2, 0.025, 0.4]} color="#161616" rough={0.3} />
        <mesh position={[0.05, 0.635, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.17, 0.36]} />
          <meshBasicMaterial color={LIME} toneMapped={false} />
        </mesh>
        <Block pos={[-0.2, 0.6, -0.15]} size={[0.28, 0.015, 0.2]} color="#f4f2eb" />
      </group>
    </Hot>
  );
}

/** Easel + whiteboard (opens the drawing board). */
function Easel({ enabled, onHot }: { enabled: boolean; onHot: (id: HotId) => void }) {
  return (
    <Hot id="board" label="Whiteboard" labelPos={[-2.7, 3.0, 3.0]} enabled={enabled} onHot={onHot}>
      <group position={[-2.7, 0, 3.0]} rotation={[0, 0.8, 0]}>
        {/* legs */}
        <Block pos={[-0.62, 0.95, -0.06]} size={[0.07, 1.9, 0.07]} color="#7a5638" rot={[0.06, 0, 0]} />
        <Block pos={[0.62, 0.95, -0.06]} size={[0.07, 1.9, 0.07]} color="#7a5638" rot={[0.06, 0, 0]} />
        <Block pos={[0, 0.95, -0.4]} size={[0.07, 1.9, 0.07]} color="#7a5638" rot={[-0.18, 0, 0]} />
        {/* board: dark frame, white face, marker tray */}
        <Block pos={[0, 1.78, 0.0]} size={[1.7, 1.2, 0.06]} color="#2a2a2a" />
        <Block pos={[0, 1.78, 0.035]} size={[1.58, 1.08, 0.03]} color="#fbfaf6" rough={0.3} />
        <Block pos={[0, 1.15, 0.09]} size={[1.5, 0.05, 0.14]} color="#cfc9b6" />
        {/* scribbles + the three marker colours on the tray */}
        <mesh position={[-0.35, 2.05, 0.056]} rotation={[0, 0, 0.12]}>
          <planeGeometry args={[0.7, 0.035]} />
          <meshBasicMaterial color="#1f4fd6" />
        </mesh>
        <mesh position={[0.05, 1.85, 0.056]} rotation={[0, 0, -0.1]}>
          <planeGeometry args={[0.95, 0.035]} />
          <meshBasicMaterial color="#d62b2b" />
        </mesh>
        <mesh position={[-0.35, 1.58, 0.056]}>
          <ringGeometry args={[0.12, 0.145, 24]} />
          <meshBasicMaterial color="#1d9a4a" />
        </mesh>
        {["#1f4fd6", "#d62b2b", "#1d9a4a"].map((c, i) => (
          <Block key={c} pos={[-0.3 + i * 0.16, 1.2, 0.12]} size={[0.1, 0.035, 0.035]} color={c} />
        ))}
      </group>
    </Hot>
  );
}

function Frames({ enabled, onHot }: { enabled: boolean; onHot: (id: HotId) => void }) {
  return (
    <Hot id="experience" label="Experience" labelPos={[-2.55, 3.3, -3.4]} enabled={enabled} onHot={onHot}>
      <group position={[-2.55, 2.5, -3.47]}>
        <Block pos={[0, 0, 0]} size={[0.9, 1.15, 0.06]} color="#1a1a1a" />
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.76, 1.01]} />
          <meshBasicMaterial color="#f4f2eb" />
        </mesh>
        {[0.3, 0.12, -0.04, -0.2].map((y, i) => (
          <mesh key={i} position={[0, y, 0.04]}>
            <planeGeometry args={[0.5 - i * 0.06, 0.04]} />
            <meshBasicMaterial color={i === 0 ? "#141411" : "#b9b6aa"} />
          </mesh>
        ))}
        <mesh position={[0.22, -0.36, 0.04]}>
          <circleGeometry args={[0.07, 20]} />
          <meshBasicMaterial color={LIME} />
        </mesh>
      </group>
    </Hot>
  );
}

/* ------------------------------------------------------------------ */
/* Room shell, window (day/night), ON AIR sign                         */
/* ------------------------------------------------------------------ */

function Shell({ night }: { night: NightRef }) {
  const sky = useRef<THREE.MeshBasicMaterial>(null);
  const stars = useRef<THREE.Group>(null);
  const dayCol = useMemo(() => new THREE.Color("#bfe3ff"), []);
  const nightCol = useMemo(() => new THREE.Color("#0b1630"), []);
  const sign = useTextTexture("ON AIR");
  const signMat = useRef<THREE.MeshBasicMaterial>(null);
  const dim = useMemo(() => new THREE.Color("#4a3a3a"), []);
  const bright = useMemo(() => new THREE.Color("#ffffff"), []);

  useFrame(() => {
    sky.current?.color.copy(dayCol).lerp(nightCol, night.current);
    if (stars.current) stars.current.visible = night.current > 0.5;
    signMat.current?.color.copy(dim).lerp(bright, night.current);
  });

  return (
    <group>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[7.4, 0.2, 7.4]} />
        <meshStandardMaterial color="#b98a5e" roughness={0.75} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-3.3 + i * 0.6, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.012, 7.2]} />
          <meshBasicMaterial color="#8d6540" transparent opacity={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 1.8, -3.6]} receiveShadow>
        <boxGeometry args={[7.4, 3.8, 0.2]} />
        <meshStandardMaterial color="#e8e2d2" roughness={0.95} />
      </mesh>
      <mesh position={[-3.6, 1.8, 0]} receiveShadow>
        <boxGeometry args={[0.2, 3.8, 7.4]} />
        <meshStandardMaterial color="#ddd6c3" roughness={0.95} />
      </mesh>
      <Block pos={[0, 0.1, -3.46]} size={[7.2, 0.2, 0.08]} color="#fffdf6" />
      <Block pos={[-3.46, 0.1, 0]} size={[0.08, 0.2, 7.2]} color="#fffdf6" />

      {/* window */}
      <group position={[1.7, 2.2, -3.48]}>
        <Block pos={[0, 0, 0]} size={[1.9, 1.7, 0.08]} color="#ffffff" />
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.7, 1.5]} />
          <meshBasicMaterial ref={sky} color="#bfe3ff" toneMapped={false} />
        </mesh>
        <group ref={stars} visible={false}>
          {[
            [-0.5, 0.4], [0.3, 0.55], [0.55, 0.1], [-0.2, -0.2], [0.1, 0.2], [-0.6, -0.45], [0.6, -0.4],
          ].map(([x, y], i) => (
            <mesh key={i} position={[x, y, 0.055]}>
              <circleGeometry args={[0.025, 8]} />
              <meshBasicMaterial color="#ffffff" toneMapped={false} />
            </mesh>
          ))}
          <mesh position={[0.45, 0.45, 0.056]}>
            <circleGeometry args={[0.12, 20]} />
            <meshBasicMaterial color="#f4f1d8" toneMapped={false} />
          </mesh>
        </group>
        <Block pos={[0, 0, 0.07]} size={[0.06, 1.5, 0.04]} color="#ffffff" />
        <Block pos={[0, 0, 0.07]} size={[1.7, 0.06, 0.04]} color="#ffffff" />
      </group>

      {/* ON AIR sign on the left wall (lights up at night) */}
      <mesh position={[-3.48, 3.15, -1.6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.9, 0.34]} />
        <meshBasicMaterial ref={signMat} map={sign} toneMapped={false} />
      </mesh>

      {/* rug */}
      <mesh position={[0.2, 0.012, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.1, 48]} />
        <meshStandardMaterial color="#d0ff3e" roughness={1} />
      </mesh>
      <mesh position={[0.2, 0.016, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.45, 48]} />
        <meshStandardMaterial color="#141411" roughness={1} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Lights + camera rig                                                 */
/* ------------------------------------------------------------------ */

function Lights({ night }: { night: NightRef }) {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const dayCol = useMemo(() => new THREE.Color("#fff6e5"), []);
  const nightCol = useMemo(() => new THREE.Color("#6f86d6"), []);

  useFrame(() => {
    const n = night.current;
    if (hemi.current) hemi.current.intensity = 0.75 - n * 0.55;
    if (amb.current) amb.current.intensity = 0.35 - n * 0.22;
    if (sun.current) {
      sun.current.intensity = 1.5 - n * 1.25;
      sun.current.color.copy(dayCol).lerp(nightCol, n);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#fff6e5", "#6b5a45", 0.75]} />
      <ambientLight ref={amb} intensity={0.35} />
      <directionalLight
        ref={sun}
        position={[6, 9, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
    </>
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
    const pose = focus ? POSES[focus] : HOME;
    goal.current.pos.set(...pose.pos);
    goal.current.target.set(...pose.target);
    mode.current = "move";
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
      const k = 1 - Math.pow(0.0008, dt); // frame-rate independent ease
      camera.position.lerp(goal.current.pos, k);
      controls.target.lerp(goal.current.target, k);
      camera.lookAt(controls.target);
      const done = camera.position.distanceTo(goal.current.pos) < 0.02 && controls.target.distanceTo(goal.current.target) < 0.02;
      if (done) {
        camera.position.copy(goal.current.pos);
        controls.target.copy(goal.current.target);
        if (!focus) {
          controls.enabled = true;
          controls.update();
          mode.current = "free";
        } else {
          mode.current = "still"; // stay on the object
          camera.lookAt(controls.target);
        }
      }
    }
  });

  return null;
}

/** Eases a 0..1 "night" value toward the requested state. */
function NightClock({ night, value }: { night: NightRef; value: boolean }) {
  useFrame((_, dt) => {
    const t = value ? 1 : 0;
    night.current += (t - night.current) * Math.min(1, dt * 3);
    if (Math.abs(t - night.current) < 0.002) night.current = t;
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

type Props = {
  running: boolean;
  night: boolean;
  entered: boolean;
  focus: HotId | null;
  onHot: (id: HotId) => void;
  onReady?: () => void;
};

export default function Room({ running, night, entered, focus, onHot, onReady }: Props) {
  const nightRef = useRef(0);
  const enabled = entered && !focus;

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={running ? "always" : "never"}
      camera={{ position: FAR, fov: typeof window !== "undefined" && window.innerWidth < 640 ? 52 : 40, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.style.touchAction = "pan-y";
        onReady?.();
      }}
      aria-hidden="true"
    >
      <NightClock night={nightRef} value={night} />
      <Lights night={nightRef} />

      <group>
        <Shell night={nightRef} />
        <Desk enabled={enabled} onHot={onHot} />
        <DeskLight night={nightRef} />
        <Chair />
        <Bookshelf enabled={enabled} onHot={onHot} />
        <Plant />
        <FloorLamp night={nightRef} />
        <SideTable enabled={enabled} onHot={onHot} />
        <Easel enabled={enabled} onHot={onHot} />
        <Frames enabled={enabled} onHot={onHot} />
      </group>

      <OrbitControls
        makeDefault
        target={HOME.target}
        enabled={false}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        minPolarAngle={0.85}
        maxPolarAngle={1.35}
        minAzimuthAngle={0.2}
        maxAzimuthAngle={1.35}
      />
      <Rig entered={entered} focus={focus} />
    </Canvas>
  );
}
