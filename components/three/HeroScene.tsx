"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { AreaKey } from "../data";

/* ------------------------------------------------------------------ */
/* Palette & layout                                                    */
/* ------------------------------------------------------------------ */

const C = {
  ai: "#22d3ee",
  web: "#3b82f6",
  support: "#a855f7",
  hub: "#60a5fa",
  green: "#34d399",
  amber: "#fbbf24",
  rose: "#fb7185",
};

type Palette = {
  blend: THREE.Blending;
  panel: string;
  panelOpacity: number;
  text: string;
  star: string;
  slate: string;
  glowK: number;
};

const DARK: Palette = {
  blend: THREE.AdditiveBlending,
  panel: "#0a1330",
  panelOpacity: 0.86,
  text: "#e8eefc",
  star: "#9db8ff",
  slate: "#475569",
  glowK: 1,
};
const LIGHT: Palette = {
  blend: THREE.NormalBlending,
  panel: "#ffffff",
  panelOpacity: 0.94,
  text: "#0b1226",
  star: "#6074b4",
  slate: "#a7b3c9",
  glowK: 0.45,
};

const HUB = new THREE.Vector3(0, 0.05, 0);
const POS: Record<AreaKey, THREE.Vector3> = {
  ai: new THREE.Vector3(-2.05, 1.05, 0),
  web: new THREE.Vector3(2.0, 0.75, -0.3),
  support: new THREE.Vector3(-0.15, -1.75, 0.35),
};
const LABELS: Record<AreaKey, { text: string; offset: [number, number, number]; hit: number }> = {
  ai: { text: "AI AUTOMATION", offset: [0, -1.02, 0.2], hit: 1.1 },
  web: { text: "WEB DEVELOPMENT", offset: [0, 1.0, 0.2], hit: 1.2 },
  support: { text: "CUSTOMER SUPPORT", offset: [0, -0.78, 0.2], hit: 1.05 },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function useDispose(...items: { dispose: () => void }[]) {
  useEffect(() => () => items.forEach((i) => i.dispose()), items); // eslint-disable-line react-hooks/exhaustive-deps
}

let glowTexture: THREE.Texture | null = null;
function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  glowTexture = new THREE.CanvasTexture(c);
  return glowTexture;
}

function makeLabelTexture(text: string, color: string, textColor: string) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 112;
  const ctx = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const draw = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.font = '600 38px "JetBrains Mono", ui-monospace, Consolas, monospace';
    const tw = ctx.measureText(text).width + text.length * 5;
    const pw = Math.min(c.width - 8, tw + 96);
    const px = (c.width - pw) / 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(px, 16, pw, 80, 40);
    else ctx.rect(px, 16, pw, 80);
    ctx.fillStyle = textColor === "#0b1226" ? "rgba(255,255,255,0.85)" : "rgba(8,14,34,0.72)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(px + 40, 56, 8, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    let x = px + 64;
    for (const ch of text) {
      ctx.fillText(ch, x, 58);
      x += ctx.measureText(ch).width + 5;
    }
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw).catch(() => undefined);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Primitive building blocks                                           */
/* ------------------------------------------------------------------ */

function Panel({
  w,
  h,
  r = 0.08,
  color,
  opacity,
  border,
  borderOpacity = 0.75,
}: {
  w: number;
  h: number;
  r?: number;
  color: string;
  opacity: number;
  border?: string;
  borderOpacity?: number;
}) {
  const { fill, outline } = useMemo(() => {
    const shape = roundedRect(w, h, r);
    const fill = new THREE.ShapeGeometry(shape, 6);
    const outline = new THREE.BufferGeometry().setFromPoints(shape.getPoints(6).map((p) => new THREE.Vector3(p.x, p.y, 0.002)));
    return { fill, outline };
  }, [w, h, r]);
  useDispose(fill, outline);
  return (
    <group>
      <mesh geometry={fill}>
        <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {border && (
        <lineLoop geometry={outline}>
          <lineBasicMaterial color={border} transparent opacity={borderOpacity} />
        </lineLoop>
      )}
    </group>
  );
}

function Glow({ color, scale, opacity, pal }: { color: string; scale: number; opacity: number; pal: Palette }) {
  return (
    <sprite scale={[scale, scale, 1]}>
      <spriteMaterial
        map={getGlowTexture()}
        color={color}
        transparent
        opacity={opacity * pal.glowK}
        depthWrite={false}
        blending={pal.blend}
      />
    </sprite>
  );
}

function WindowDots({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0.01]}>
      {[C.rose, C.amber, C.green].map((c, i) => (
        <mesh key={c} position={[i * 0.075, 0, 0]}>
          <circleGeometry args={[0.024, 16]} />
          <meshBasicMaterial color={c} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Background                                                          */
/* ------------------------------------------------------------------ */

function Starfield({ pal }: { pal: Palette }) {
  const ref = useRef<THREE.Points>(null);
  const geom = useMemo(() => {
    const n = 520;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 5 + Math.random() * 8;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      // Keep every star well behind the camera (z <= ~3) so none balloon up close.
      arr[i * 3 + 2] = r * Math.cos(ph) * 0.6 - 5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  useDispose(geom);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.012;
  });
  return (
    <points ref={ref} geometry={geom}>
      <pointsMaterial
        map={getGlowTexture()}
        color={pal.star}
        size={0.07}
        sizeAttenuation
        transparent
        opacity={0.75}
        depthWrite={false}
        blending={pal.blend}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Central hub                                                         */
/* ------------------------------------------------------------------ */

function Hub({ pal }: { pal: Palette }) {
  const spin = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  useFrame((s, dt) => {
    if (spin.current) {
      spin.current.rotation.y += dt * 0.45;
      spin.current.rotation.x += dt * 0.2;
      const p = 1 + Math.sin(s.clock.elapsedTime * 2) * 0.05;
      spin.current.scale.setScalar(p);
    }
    if (ring.current) ring.current.rotation.z += dt * 0.3;
  });
  return (
    <group position={HUB}>
      <Glow color={C.hub} scale={1.9} opacity={0.75} pal={pal} />
      <group ref={spin}>
        <mesh>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#0e1a3a" emissive={C.web} emissiveIntensity={1.3} flatShading metalness={0.3} roughness={0.35} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.46, 0]} />
          <meshBasicMaterial color="#7dd3fc" wireframe transparent opacity={0.4} />
        </mesh>
      </group>
      <mesh ref={ring} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[0.68, 0.006, 8, 96]} />
        <meshBasicMaterial color={C.support} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cluster A — AI Automation: neural brain, workflow pipeline, agent   */
/* ------------------------------------------------------------------ */

function fibonacciSphere(n: number, r: number) {
  const pts: THREE.Vector3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = g * i;
    pts.push(new THREE.Vector3(Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r));
  }
  return pts;
}

function AICluster({ pal }: { pal: Palette }) {
  const spin = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const agent = useRef<THREE.Mesh>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const pipeNodes = useRef<(THREE.Mesh | null)[]>([]);

  const { nodes, segments } = useMemo(() => {
    const nodes = fibonacciSphere(36, 0.62);
    const seen = new Set<string>();
    const pos: number[] = [];
    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => ({ j, d: a.distanceTo(b) }))
        .filter((o) => o.j !== i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3)
        .forEach(({ j }) => {
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (seen.has(key)) return;
          seen.add(key);
          pos.push(a.x, a.y, a.z, nodes[j].x, nodes[j].y, nodes[j].z);
        });
    });
    const segments = new THREE.BufferGeometry();
    segments.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return { nodes, segments };
  }, []);
  useDispose(segments);

  useLayoutEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    nodes.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
    mesh.instanceMatrix.needsUpdate = true;
  }, [nodes]);

  const pipeX = [-0.6, -0.2, 0.2, 0.6];

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    if (spin.current) {
      spin.current.rotation.y += dt * 0.3;
      spin.current.rotation.z = Math.sin(t * 0.3) * 0.15;
    }
    if (agent.current) {
      agent.current.position.set(Math.cos(t * 0.9) * 0.92, Math.sin(t * 0.9) * 0.28, Math.sin(t * 0.9) * 0.92);
      agent.current.rotation.x += dt * 1.5;
      agent.current.rotation.y += dt * 1.2;
    }
    // Automation pulse travelling through the pipeline.
    const px = -0.75 + ((t * 0.55) % 1) * 1.5;
    if (pulse.current) pulse.current.position.x = px;
    pipeNodes.current.forEach((n, i) => {
      if (!n) return;
      const near = Math.max(0, 1 - Math.abs(px - pipeX[i]) / 0.18);
      n.scale.setScalar(1 + near * 0.35);
    });
  });

  return (
    <group>
      <Glow color={C.ai} scale={2.4} opacity={0.35} pal={pal} />
      <group ref={spin}>
        <instancedMesh ref={nodesRef} args={[undefined, undefined, nodes.length]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color={C.ai} />
        </instancedMesh>
        <lineSegments geometry={segments}>
          <lineBasicMaterial color={C.ai} transparent opacity={0.4} depthWrite={false} blending={pal.blend} />
        </lineSegments>
      </group>
      <mesh>
        <icosahedronGeometry args={[0.2, 2]} />
        <meshStandardMaterial color="#082f3a" emissive={C.ai} emissiveIntensity={1.4} roughness={0.4} />
      </mesh>
      <mesh ref={agent}>
        <octahedronGeometry args={[0.07, 0]} />
        <meshBasicMaterial color={C.support} />
      </mesh>

      {/* Workflow automation pipeline */}
      <group position={[0, 0.98, 0.1]}>
        <mesh>
          <boxGeometry args={[1.32, 0.008, 0.008]} />
          <meshBasicMaterial color={C.ai} transparent opacity={0.5} />
        </mesh>
        {pipeX.map((x, i) => (
          <mesh
            key={x}
            position={[x, 0, 0]}
            ref={(el) => {
              pipeNodes.current[i] = el;
            }}
          >
            <boxGeometry args={[0.15, 0.15, 0.15]} />
            <meshStandardMaterial
              color={pal.panel}
              emissive={i % 2 ? C.web : C.ai}
              emissiveIntensity={0.55}
              roughness={0.4}
              metalness={0.2}
            />
          </mesh>
        ))}
        <mesh ref={pulse}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cluster B — Web Development: code editor, UI window, server stack   */
/* ------------------------------------------------------------------ */

const CODE_LINES: [number, number, keyof typeof C | "slate"][] = [
  [0, 0.5, "support"],
  [0.1, 0.72, "ai"],
  [0.2, 0.44, "web"],
  [0.2, 0.62, "slate"],
  [0.1, 0.36, "ai"],
  [0, 0.24, "support"],
];

function WebCluster({ pal }: { pal: Palette }) {
  const lineRefs = useRef<(THREE.Group | null)[]>([]);
  const leds = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const cycle = (t * 1.1) % (CODE_LINES.length * 0.6 + 2);
    lineRefs.current.forEach((g, i) => {
      if (!g) return;
      const k = THREE.MathUtils.clamp((cycle - i * 0.6) / 0.5, 0.02, 1);
      g.scale.x = k;
    });
    leds.current.forEach((m, i) => {
      if (!m) return;
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.35 + 0.65 * (Math.sin(t * 3 + i * 1.7) > 0.2 ? 1 : 0);
    });
  });

  return (
    <group rotation={[0, -0.32, 0]}>
      <Glow color={C.web} scale={3} opacity={0.25} pal={pal} />

      {/* Frontend: UI components window (behind) */}
      <group position={[0.42, 0.3, -0.42]}>
        <Panel w={1.15} h={0.78} color={pal.panel} opacity={pal.panelOpacity * 0.9} border={C.ai} borderOpacity={0.5} />
        <WindowDots x={-0.47} y={0.3} />
        <group position={[0, -0.06, 0.01]}>
          <group position={[-0.25, 0.02, 0]}>
            <Panel w={0.42} h={0.32} r={0.05} color={C.ai} opacity={0.22} border={C.ai} borderOpacity={0.6} />
          </group>
          <group position={[0.25, 0.08, 0]}>
            <Panel w={0.42} h={0.18} r={0.05} color={C.support} opacity={0.22} border={C.support} borderOpacity={0.6} />
          </group>
          <mesh position={[0.25, -0.12, 0]}>
            <planeGeometry args={[0.42, 0.05]} />
            <meshBasicMaterial color={C.web} transparent opacity={0.7} />
          </mesh>
        </group>
      </group>

      {/* Code editor (front) */}
      <group position={[-0.05, 0, 0]}>
        <Panel w={1.5} h={1.0} color={pal.panel} opacity={pal.panelOpacity} border={C.web} borderOpacity={0.85} />
        <WindowDots x={-0.63} y={0.405} />
        <mesh position={[0, 0.34, 0.005]}>
          <planeGeometry args={[1.5, 0.006]} />
          <meshBasicMaterial color={C.web} transparent opacity={0.5} />
        </mesh>
        {CODE_LINES.map(([indent, w, col], i) => (
          <group
            key={i}
            position={[-0.62 + indent, 0.22 - i * 0.105, 0.01]}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
          >
            <mesh position={[w / 2, 0, 0]}>
              <planeGeometry args={[w, 0.045]} />
              <meshBasicMaterial color={col === "slate" ? pal.slate : C[col]} transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Backend: server stack */}
      <group position={[0.15, -1.0, 0.1]}>
        {[0, 1, 2].map((i) => (
          <group key={i} position={[0, i * 0.15, 0]}>
            <mesh>
              <boxGeometry args={[0.74, 0.11, 0.34]} />
              <meshStandardMaterial color={pal.panel} emissive={C.web} emissiveIntensity={0.18} roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh
              position={[-0.27, 0, 0.172]}
              ref={(el) => {
                leds.current[i] = el;
              }}
            >
              <circleGeometry args={[0.022, 12]} />
              <meshBasicMaterial color={i === 1 ? C.ai : C.green} transparent />
            </mesh>
            <mesh position={[0.12, 0, 0.172]}>
              <planeGeometry args={[0.36, 0.02]} />
              <meshBasicMaterial color={C.web} transparent opacity={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cluster C — Customer Support: chatbot, bubbles, ticket dashboard    */
/* ------------------------------------------------------------------ */

const BUBBLES = [
  { left: true, w: 0.62, y: 0.13 },
  { left: false, w: 0.5, y: -0.06 },
  { left: true, w: 0.7, y: -0.25 },
];

function SupportCluster({ pal }: { pal: Palette }) {
  const bubbleRefs = useRef<(THREE.Group | null)[]>([]);
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const spark = useRef<THREE.Mesh>(null);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const cycle = t % 6;
    bubbleRefs.current.forEach((g, i) => {
      if (!g) return;
      const k = THREE.MathUtils.clamp((cycle - i * 1.1) / 0.35, 0.001, 1);
      g.scale.setScalar(k);
    });
    dots.current.forEach((d, i) => {
      if (d) d.position.y = Math.max(0, Math.sin(t * 6 - i * 0.8)) * 0.03;
    });
    if (spark.current) {
      spark.current.rotation.y += dt * 2;
      spark.current.rotation.x += dt;
    }
  });

  return (
    <group rotation={[0, 0.18, 0]}>
      <Glow color={C.support} scale={2.8} opacity={0.3} pal={pal} />

      {/* Chatbot window */}
      <Panel w={1.3} h={0.98} color={pal.panel} opacity={pal.panelOpacity} border={C.support} borderOpacity={0.85} />
      <group position={[-0.5, 0.36, 0.01]}>
        <mesh>
          <circleGeometry args={[0.06, 24]} />
          <meshBasicMaterial color={C.support} />
        </mesh>
        <mesh position={[0.045, -0.045, 0.001]}>
          <circleGeometry args={[0.018, 12]} />
          <meshBasicMaterial color={C.green} />
        </mesh>
        <mesh position={[0.25, 0.015, 0]}>
          <planeGeometry args={[0.3, 0.035]} />
          <meshBasicMaterial color={pal.text} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0.2, -0.035, 0]}>
          <planeGeometry args={[0.2, 0.025]} />
          <meshBasicMaterial color={pal.slate} />
        </mesh>
      </group>
      {BUBBLES.map((b, i) => (
        <group
          key={i}
          position={[b.left ? -0.6 + b.w / 2 : 0.6 - b.w / 2, b.y, 0.02]}
          ref={(el) => {
            bubbleRefs.current[i] = el;
          }}
        >
          <Panel
            w={b.w}
            h={0.14}
            r={0.07}
            color={b.left ? C.support : C.web}
            opacity={b.left ? 0.35 : 0.55}
            border={b.left ? C.support : C.web}
            borderOpacity={0.7}
          />
        </group>
      ))}
      <group position={[-0.5, -0.4, 0.02]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[i * 0.06, 0, 0]}
            ref={(el) => {
              dots.current[i] = el;
            }}
          >
            <circleGeometry args={[0.018, 12]} />
            <meshBasicMaterial color={C.support} />
          </mesh>
        ))}
      </group>
      <mesh ref={spark} position={[0.55, 0.37, 0.08]}>
        <octahedronGeometry args={[0.06, 0]} />
        <meshBasicMaterial color={C.ai} />
      </mesh>

      {/* Support ticket dashboard */}
      <group position={[1.0, 0.04, -0.2]} rotation={[0, -0.45, 0]}>
        {[C.green, C.amber, C.ai].map((col, i) => (
          <group key={col} position={[0, 0.27 - i * 0.27, 0]}>
            <Panel w={0.64} h={0.2} r={0.05} color={pal.panel} opacity={pal.panelOpacity} border={col} borderOpacity={0.7} />
            <mesh position={[-0.24, 0, 0.01]}>
              <circleGeometry args={[0.025, 12]} />
              <meshBasicMaterial color={col} />
            </mesh>
            <mesh position={[0.03, 0.025, 0.01]}>
              <planeGeometry args={[0.38, 0.03]} />
              <meshBasicMaterial color={pal.text} transparent opacity={0.6} />
            </mesh>
            <mesh position={[-0.02, -0.03, 0.01]}>
              <planeGeometry args={[0.28, 0.022]} />
              <meshBasicMaterial color={pal.slate} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cluster wrapper: float, hover emphasis, label, hit area             */
/* ------------------------------------------------------------------ */

function Cluster({
  k,
  active,
  pal,
  onHover,
  onSelect,
  children,
}: {
  k: AreaKey;
  active: AreaKey | null;
  pal: Palette;
  onHover: (k: AreaKey | null) => void;
  onSelect: (k: AreaKey) => void;
  children: ReactNode;
}) {
  const g = useRef<THREE.Group>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const label = useMemo(() => makeLabelTexture(LABELS[k].text, C[k], pal.text), [k, pal.text]);
  useDispose(label);
  const base = POS[k];
  const phase = k === "ai" ? 0 : k === "web" ? 2.1 : 4.2;

  useFrame((s, dt) => {
    if (!g.current) return;
    const t = s.clock.elapsedTime;
    const target = active === k ? 1.1 : active ? 0.94 : 1;
    const sc = THREE.MathUtils.damp(g.current.scale.x, target, 6, dt);
    g.current.scale.setScalar(sc);
    g.current.position.set(base.x, base.y + Math.sin(t * 0.8 + phase) * 0.07, base.z);
    if (ringMat.current) {
      ringMat.current.opacity = THREE.MathUtils.damp(ringMat.current.opacity, active === k ? 0.7 : 0.12, 6, dt);
    }
  });

  return (
    <group ref={g} position={base}>
      {children}
      <mesh position={[0, 0, -0.5]}>
        <ringGeometry args={[LABELS[k].hit, LABELS[k].hit + 0.012, 96]} />
        <meshBasicMaterial ref={ringMat} color={C[k]} transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <sprite position={LABELS[k].offset} scale={[1.7, 0.3, 1]}>
        <spriteMaterial map={label} transparent depthWrite={false} />
      </sprite>
      <mesh
        onPointerEnter={(e) => {
          e.stopPropagation();
          onHover(k);
          document.body.style.cursor = "pointer";
        }}
        onPointerLeave={() => {
          onHover(null);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(k);
        }}
      >
        <sphereGeometry args={[LABELS[k].hit, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Connections + travelling data particles                             */
/* ------------------------------------------------------------------ */

function Connections({ active, pal }: { active: AreaKey | null; pal: Palette }) {
  const pointsRef = useRef<THREE.Points>(null);
  const lineMats = useRef<(THREE.LineBasicMaterial | null)[]>([]);

  const { curves, lines, particleGeom, perCurve } = useMemo(() => {
    const edge = (from: THREE.Vector3, to: THREE.Vector3, inset: number) =>
      to.clone().add(from.clone().sub(to).normalize().multiplyScalar(inset));
    const defs: { a: THREE.Vector3; b: THREE.Vector3; color: string; keys: AreaKey[] }[] = [];
    (Object.keys(POS) as AreaKey[]).forEach((k) => {
      defs.push({ a: edge(POS[k], HUB, 0.5), b: edge(HUB, POS[k], 0.8), color: C[k], keys: [k] });
    });
    const ring: [AreaKey, AreaKey][] = [
      ["ai", "web"],
      ["web", "support"],
      ["support", "ai"],
    ];
    ring.forEach(([x, y]) => defs.push({ a: edge(POS[y], POS[x], 0.95), b: edge(POS[x], POS[y], 0.95), color: C[x], keys: [x, y] }));

    const curves = defs.map((d) => {
      const mid = d.a.clone().add(d.b).multiplyScalar(0.5);
      const ctrl = d.keys.length === 1 ? mid.add(new THREE.Vector3(0, 0, 0.9)) : mid.multiplyScalar(1.35).add(new THREE.Vector3(0, 0, -0.6));
      return { curve: new THREE.QuadraticBezierCurve3(d.a, ctrl, d.b), color: d.color, keys: d.keys };
    });

    const lines = curves.map((c) => new THREE.BufferGeometry().setFromPoints(c.curve.getPoints(48)));

    const perCurve = 4;
    const n = curves.length * perCurve;
    const particleGeom = new THREE.BufferGeometry();
    const colors = new Float32Array(n * 3);
    const tmp = new THREE.Color();
    curves.forEach((c, ci) => {
      tmp.set(c.color);
      for (let j = 0; j < perCurve; j++) tmp.toArray(colors, (ci * perCurve + j) * 3);
    });
    particleGeom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    particleGeom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { curves, lines, particleGeom, perCurve };
  }, []);
  useDispose(particleGeom, ...lines);

  const lineObjects = useMemo(
    () =>
      lines.map((geo, i) => {
        const mat = new THREE.LineBasicMaterial({
          color: curves[i].color,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
          blending: pal.blend,
        });
        lineMats.current[i] = mat;
        return new THREE.Line(geo, mat);
      }),
    [lines, curves, pal.blend]
  );
  useEffect(() => () => lineObjects.forEach((l) => (l.material as THREE.Material).dispose()), [lineObjects]);

  const tmpV = useMemo(() => new THREE.Vector3(), []);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const attr = particleGeom.getAttribute("position") as THREE.BufferAttribute;
    curves.forEach((c, ci) => {
      const speed = c.keys.length === 1 ? 0.22 : 0.12;
      for (let j = 0; j < perCurve; j++) {
        const u = (t * speed + j / perCurve + ci * 0.13) % 1;
        c.curve.getPointAt(u, tmpV);
        attr.setXYZ(ci * perCurve + j, tmpV.x, tmpV.y, tmpV.z);
      }
      const mat = lineMats.current[ci];
      if (mat) {
        const on = active && c.keys.includes(active);
        mat.opacity = THREE.MathUtils.damp(mat.opacity, on ? 0.85 : active ? 0.14 : 0.32, 6, dt);
      }
    });
    attr.needsUpdate = true;
  });

  return (
    <group>
      {lineObjects.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      <points ref={pointsRef} geometry={particleGeom}>
        <pointsMaterial
          map={getGlowTexture()}
          vertexColors
          size={0.16}
          sizeAttenuation
          transparent
          depthWrite={false}
          blending={pal.blend}
        />
      </points>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Camera rig: mouse parallax + scroll-driven move                     */
/* ------------------------------------------------------------------ */

function Rig({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { camera, size } = useThree();

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.2);
    const aspect = size.width / Math.max(size.height, 1);
    const baseZ = aspect < 1.05 ? 9.6 / Math.max(aspect, 0.6) : 9.6;
    camera.position.z = THREE.MathUtils.damp(camera.position.z, baseZ + scroll * 2.2, 3, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, -scroll * 0.8, 3, dt);
    camera.lookAt(0, 0, 0);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.current.x * 0.32 + scroll * 0.45, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pointer.current.y * 0.16 + scroll * 0.12, 3, dt);
  });

  return <group ref={group}>{children}</group>;
}

/* ------------------------------------------------------------------ */
/* Exported canvas                                                     */
/* ------------------------------------------------------------------ */

export type HeroSceneProps = {
  active: AreaKey | null;
  isLight: boolean;
  running: boolean;
  onHover: (k: AreaKey | null) => void;
  onSelect: (k: AreaKey) => void;
  onReady: () => void;
  onLost: () => void;
};

export default function HeroScene({ active, isLight, running, onHover, onSelect, onReady, onLost }: HeroSceneProps) {
  const pal = isLight ? LIGHT : DARK;

  useEffect(() => () => {
    document.body.style.cursor = "";
  }, []);

  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 9.6], fov: 40, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onLost();
        });
        requestAnimationFrame(() => onReady());
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.7} />
      <pointLight position={[-4, 3, 5]} intensity={40} color={C.ai} />
      <pointLight position={[4, -2, 4]} intensity={30} color={C.support} />
      <Rig>
        <group key={isLight ? "light" : "dark"}>
          <Starfield pal={pal} />
          <Connections active={active} pal={pal} />
          <Hub pal={pal} />
          <Cluster k="ai" active={active} pal={pal} onHover={onHover} onSelect={onSelect}>
            <AICluster pal={pal} />
          </Cluster>
          <Cluster k="web" active={active} pal={pal} onHover={onHover} onSelect={onSelect}>
            <WebCluster pal={pal} />
          </Cluster>
          <Cluster k="support" active={active} pal={pal} onHover={onHover} onSelect={onSelect}>
            <SupportCluster pal={pal} />
          </Cluster>
        </group>
      </Rig>
    </Canvas>
  );
}
