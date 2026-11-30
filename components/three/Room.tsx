"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

type Vec3 = [number, number, number];

const LIME = "#d0ff3e";
const BOOK_COLORS = ["#d0ff3e", "#ff9c78", "#82c8ff", "#f28cb1", "#ffb84d", "#5edca0", "#c3a3f5", "#f4f2eb"];

/** Deterministic pseudo-random so the shelves look identical on every render. */
const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function Block({
  pos,
  size,
  color,
  rough = 0.8,
  emissive,
  intensity = 0,
}: {
  pos: Vec3;
  size: Vec3;
  color: string;
  rough?: number;
  emissive?: string;
  intensity?: number;
}) {
  return (
    <mesh position={pos} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={rough} emissive={emissive ?? "#000000"} emissiveIntensity={intensity} />
    </mesh>
  );
}

/** Clickable object: pointer cursor, floating label on hover, scrolls the page to a section. */
function Hot({ id, label, labelPos, onGo, children }: { id: string; label: string; labelPos: Vec3; onGo: (id: string) => void; children: ReactNode }) {
  const [hover, setHover] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
      onClick={(e) => {
        e.stopPropagation();
        onGo(id);
      }}
    >
      {children}
      {hover && (
        <Html position={labelPos} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-full bg-cyan px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-on shadow-lg">
            {label} ↗
          </div>
        </Html>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Monitor screen texture ("moiz_os" code window)                      */
/* ------------------------------------------------------------------ */

function useScreenTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0e0f0c";
    g.fillRect(0, 0, c.width, c.height);
    // window bar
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
    g.fillText("moiz_os — agent.py", 240, 22);
    // code lines
    const lines: [number, string, number][] = [
      [0, "async def run_agent(task):", 0],
      [1, "plan = await llm.plan(task)", 1],
      [1, "for step in plan.steps:", 1],
      [2, "result = await tools.call(step)", 2],
      [2, "memory.add(step, result)", 3],
      [1, "return summarize(memory)", 1],
      [0, "", 0],
      [0, "# ✦ shipping AI that works", 4],
    ];
    const cols = ["#f4f2eb", "#d0ff3e", "#82c8ff", "#ff9c78", "#7e7d75"];
    g.font = "500 20px monospace";
    lines.forEach(([indent, text, ci], i) => {
      g.fillStyle = cols[ci];
      g.fillText(text, 28 + indent * 26, 78 + i * 34);
    });
    // accent bar
    g.fillStyle = "#d0ff3e";
    g.fillRect(0, c.height - 8, c.width, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
}

/* ------------------------------------------------------------------ */
/* Furniture                                                           */
/* ------------------------------------------------------------------ */

function Desk({ onGo }: { onGo: (id: string) => void }) {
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
      {/* desk top + legs */}
      <Block pos={[-0.4, 1.05, -2.8]} size={[3.6, 0.12, 1.3]} color="#5a3f2c" rough={0.6} />
      {[
        [-2.1, -3.3],
        [-2.1, -2.3],
        [1.3, -3.3],
        [1.3, -2.3],
      ].map(([x, z], i) => (
        <Block key={i} pos={[x, 0.5, z]} size={[0.1, 1, 0.1]} color="#2a1d14" />
      ))}
      {/* drawer */}
      <Block pos={[0.9, 0.62, -2.8]} size={[0.8, 0.8, 1.1]} color="#4a3322" />
      <Block pos={[0.9, 0.7, -2.23]} size={[0.5, 0.05, 0.03]} color={LIME} emissive={LIME} intensity={0.4} />

      {/* monitor */}
      <Hot id="work" label="Work" labelPos={[-0.4, 2.85, -3]} onGo={onGo}>
        <Block pos={[-0.4, 1.13, -3.05]} size={[0.5, 0.04, 0.3]} color="#161616" />
        <Block pos={[-0.4, 1.4, -3.08]} size={[0.1, 0.5, 0.08]} color="#161616" />
        <Block pos={[-0.4, 2.1, -3.08]} size={[1.9, 1.1, 0.08]} color="#121212" rough={0.4} />
        <mesh position={[-0.4, 2.1, -3.035]}>
          <planeGeometry args={[1.8, 1.01]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </Hot>

      {/* keyboard + mouse */}
      <Block pos={[-0.4, 1.14, -2.45]} size={[1, 0.05, 0.32]} color="#1c1c1c" rough={0.5} />
      <mesh position={[-0.4, 1.1, -2.45]}>
        <boxGeometry args={[1.04, 0.02, 0.36]} />
        <meshStandardMaterial ref={rgb} color="#d0ff3e" emissive="#d0ff3e" emissiveIntensity={1.2} />
      </mesh>
      <Block pos={[0.55, 1.13, -2.45]} size={[0.14, 0.04, 0.22]} color="#1c1c1c" rough={0.5} />

      {/* PC tower with glass + rgb */}
      <Block pos={[-1.6, 1.58, -2.85]} size={[0.5, 0.95, 0.9]} color="#151515" rough={0.4} />
      <mesh position={[-1.34, 1.58, -2.85]}>
        <boxGeometry args={[0.02, 0.8, 0.75]} />
        <meshStandardMaterial color="#1b2a30" transparent opacity={0.55} roughness={0.1} />
      </mesh>
      <mesh position={[-1.37, 1.58, -2.85]}>
        <boxGeometry args={[0.02, 0.6, 0.04]} />
        <meshStandardMaterial color="#f28cb1" emissive="#f28cb1" emissiveIntensity={1.6} />
      </mesh>

      {/* floating AI core */}
      <mesh ref={core} position={[1.7, 3.15, -2.6]}>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color={LIME} emissive={LIME} emissiveIntensity={0.9} wireframe />
      </mesh>

      {/* desk lamp */}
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
        <pointLight position={[0.15, 0.6, 0.1]} intensity={0.9} distance={3.5} color="#ffd9a8" />
      </group>

      {/* mug */}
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

function Bookshelf({ onGo }: { onGo: (id: string) => void }) {
  const shelfY = SHELF_Y;
  const books = useMemo(() => {
    const out: { z: number; y: number; h: number; w: number; color: string }[] = [];
    shelfY.forEach((y, row) => {
      let z = -0.78;
      let n = 0;
      while (z < 0.72) {
        const w = 0.07 + rand(row * 31 + n) * 0.07;
        const h = 0.4 + rand(row * 17 + n * 3) * 0.28;
        out.push({ z: z + w / 2, y: y + 0.03 + h / 2, h, w, color: BOOK_COLORS[Math.floor(rand(row * 7 + n * 5) * BOOK_COLORS.length)] });
        z += w + 0.01;
        n++;
        if (rand(row * 13 + n) > 0.86) z += 0.18; // gap
      }
    });
    return out;
  }, [shelfY]);

  return (
    <Hot id="about" label="About" labelPos={[-3, 3.1, 0.5]} onGo={onGo}>
      <group position={[-3.28, 0, 0.5]}>
        {[-0.9, 0.9].map((z) => (
          <Block key={z} pos={[0, 1.3, z]} size={[0.6, 2.6, 0.08]} color="#7a5638" />
        ))}
        {shelfY.map((y) => (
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

function FloorLamp() {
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
        <meshStandardMaterial color="#fff2d6" side={THREE.DoubleSide} emissive="#ffd9a8" emissiveIntensity={0.8} />
      </mesh>
      <pointLight position={[0, 2.4, 0]} intensity={1.2} distance={6} color="#ffd9a8" />
    </group>
  );
}

function SideTable({ onGo }: { onGo: (id: string) => void }) {
  return (
    <Hot id="contact" label="Contact" labelPos={[1.9, 1.6, 0.9]} onGo={onGo}>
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
        {/* phone */}
        <Block pos={[0.05, 0.62, 0.02]} size={[0.2, 0.025, 0.4]} color="#161616" rough={0.3} />
        <mesh position={[0.05, 0.635, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.17, 0.36]} />
          <meshBasicMaterial color={LIME} toneMapped={false} />
        </mesh>
        {/* envelope */}
        <Block pos={[-0.2, 0.6, -0.15]} size={[0.28, 0.015, 0.2]} color="#f4f2eb" />
      </group>
    </Hot>
  );
}

function Frames({ onGo }: { onGo: (id: string) => void }) {
  return (
    <Hot id="experience" label="Experience" labelPos={[-2.55, 3.3, -3.4]} onGo={onGo}>
      <group position={[-2.55, 2.5, -3.47]}>
        <Block pos={[0, 0, 0]} size={[0.9, 1.15, 0.06]} color="#1a1a1a" />
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.76, 1.01]} />
          <meshBasicMaterial color="#f4f2eb" />
        </mesh>
        {/* "certificate" lines */}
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
/* Room shell                                                          */
/* ------------------------------------------------------------------ */

function Shell() {
  return (
    <group>
      {/* floor */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[7.4, 0.2, 7.4]} />
        <meshStandardMaterial color="#b98a5e" roughness={0.75} />
      </mesh>
      {/* floor planks */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-3.3 + i * 0.6, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.012, 7.2]} />
          <meshBasicMaterial color="#8d6540" transparent opacity={0.55} />
        </mesh>
      ))}
      {/* walls */}
      <mesh position={[0, 1.8, -3.6]} receiveShadow>
        <boxGeometry args={[7.4, 3.8, 0.2]} />
        <meshStandardMaterial color="#e8e2d2" roughness={0.95} />
      </mesh>
      <mesh position={[-3.6, 1.8, 0]} receiveShadow>
        <boxGeometry args={[0.2, 3.8, 7.4]} />
        <meshStandardMaterial color="#ddd6c3" roughness={0.95} />
      </mesh>
      {/* baseboards */}
      <Block pos={[0, 0.1, -3.46]} size={[7.2, 0.2, 0.08]} color="#fffdf6" />
      <Block pos={[-3.46, 0.1, 0]} size={[0.08, 0.2, 7.2]} color="#fffdf6" />
      {/* window */}
      <group position={[1.7, 2.2, -3.48]}>
        <Block pos={[0, 0, 0]} size={[1.9, 1.7, 0.08]} color="#ffffff" />
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.7, 1.5]} />
          <meshBasicMaterial color="#bfe3ff" toneMapped={false} />
        </mesh>
        <Block pos={[0, 0, 0.07]} size={[0.06, 1.5, 0.04]} color="#ffffff" />
        <Block pos={[0, 0, 0.07]} size={[1.7, 0.06, 0.04]} color="#ffffff" />
        {/* cloud */}
        <mesh position={[-0.35, 0.3, 0.06]}>
          <planeGeometry args={[0.5, 0.14]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      </group>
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
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export default function Room({ running, onGo }: { running: boolean; onGo: (id: string) => void }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={running ? "always" : "never"}
      camera={{ position: [8.6, 7.1, 9.6], fov: window.innerWidth < 640 ? 50 : 40, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        // allow vertical page scroll when the finger starts on the canvas (OrbitControls sets "none")
        gl.domElement.style.touchAction = "pan-y";
      }}
      aria-hidden="true"
    >
      <hemisphereLight args={["#fff6e5", "#6b5a45", 0.75]} />
      <ambientLight intensity={0.35} />
      <directionalLight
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

      <group position={[0, 0, 0]}>
        <Shell />
        <Desk onGo={onGo} />
        <Chair />
        <Bookshelf onGo={onGo} />
        <Plant />
        <FloorLamp />
        <SideTable onGo={onGo} />
        <Frames onGo={onGo} />
      </group>

      <OrbitControls
        target={[0, 0.9, 0]}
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
    </Canvas>
  );
}
