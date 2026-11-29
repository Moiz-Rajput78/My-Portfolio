"use client";

/** Reusable procedural 3D pieces (AI brain, web windows, support chat) shared by the canvases. */

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Palette & layout                                                    */
/* ------------------------------------------------------------------ */

export const C = {
  ai: "#6e8eef",
  web: "#c3a3f5",
  support: "#f28cb1",
  hub: "#c3a3f5",
  green: "#34d399",
  amber: "#fbbf24",
  rose: "#fb7185",
};

export type Palette = {
  blend: THREE.Blending;
  panel: string;
  panelOpacity: number;
  text: string;
  star: string;
  slate: string;
  glowK: number;
};

export const DARK: Palette = {
  blend: THREE.AdditiveBlending,
  panel: "#0a1330",
  panelOpacity: 0.86,
  text: "#e8eefc",
  star: "#9db8ff",
  slate: "#475569",
  glowK: 1,
};
export const LIGHT: Palette = {
  blend: THREE.NormalBlending,
  panel: "#ffffff",
  panelOpacity: 0.94,
  text: "#0b1226",
  star: "#6074b4",
  slate: "#a7b3c9",
  glowK: 0.45,
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function roundedRect(w: number, h: number, r: number) {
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

export function useDispose(...items: { dispose: () => void }[]) {
  useEffect(() => () => items.forEach((i) => i.dispose()), items); // eslint-disable-line react-hooks/exhaustive-deps
}

let glowTexture: THREE.Texture | null = null;
export function getGlowTexture() {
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

export function makeLabelTexture(text: string, color: string, textColor: string) {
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

export function Panel({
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

export function Glow({ color, scale, opacity, pal }: { color: string; scale: number; opacity: number; pal: Palette }) {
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

export function WindowDots({ x, y }: { x: number; y: number }) {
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

/* Cluster A — AI Automation: neural brain, workflow pipeline, agent   */
/* ------------------------------------------------------------------ */

export function fibonacciSphere(n: number, r: number) {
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

export function AICluster({ pal }: { pal: Palette }) {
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

export function WebCluster({ pal }: { pal: Palette }) {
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

export function SupportCluster({ pal }: { pal: Palette }) {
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
