"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { musicLevel } from "./audio";
import { KEY_CODES, pressed } from "./input";
import { Box, Cyl, Hot, LIME, RBox, Sphere, useRoom, type Vec3 } from "./kit";
import { getSnake } from "./snake";
import { IDE_CHARS, certificateTexture, drawIde, drawTerminal, posterTexture, stickyTexture, woodTexture } from "./textures";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

/** A canvas + texture pair; callers redraw it and set `needsUpdate`. */
function useCanvasTex(w: number, h: number) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { tex, g };
  }, [w, h]);
}

/** Main monitor: the editor types the file out by itself (faster while you hit real keys), then restarts. */
function useIdeScreen() {
  const { tex, g } = useCanvasTex(1280, 720);
  const typed = useRef(30);
  const acc = useRef(0);
  const hold = useRef(0);
  useFrame(({ clock }, dt) => {
    acc.current += dt;
    if (acc.current < 1 / 14) return;
    const d = acc.current;
    acc.current = 0;
    if (typed.current < IDE_CHARS) typed.current += d * (26 + pressed.size * 70);
    else {
      hold.current += d;
      if (hold.current > 4) {
        hold.current = 0;
        typed.current = 0;
      }
    }
    drawIde(g, 1280, 720, Math.floor(clock.getElapsedTime() * 2) % 2 === 0, Math.floor(typed.current));
    tex.needsUpdate = true;
  });
  return tex;
}

/** Portrait monitor: a scrolling server log, or Snake while the camera is at the arcade monitor. */
function useArcadeScreen() {
  const { gameOn } = useRoom();
  const { tex, g } = useCanvasTex(540, 960);
  const acc = useRef(0);
  const logAcc = useRef(0);
  const tick = useRef(0);
  useFrame(({ clock }, dt) => {
    const blink = Math.floor(clock.getElapsedTime() * 2) % 2 === 0;
    acc.current += dt;
    if (gameOn.current) {
      const snake = getSnake();
      snake.update(dt);
      if (acc.current > 1 / 30) {
        acc.current = 0;
        snake.draw(g, 540, 960, blink);
        tex.needsUpdate = true;
      }
    } else if (acc.current > 0.5) {
      acc.current = 0;
      logAcc.current += 0.5;
      if (logAcc.current > 1.4) {
        logAcc.current = 0;
        tick.current++;
      }
      drawTerminal(g, 540, 960, blink, tick.current);
      tex.needsUpdate = true;
    }
  });
  return tex;
}

/** A thin cable following a smooth curve (power / USB / HDMI). */
function Cable({ pts, r = 0.004, c = "#151515" }: { pts: Vec3[]; r?: number; c?: string }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 6, false), [pts, r]);
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color={c} roughness={0.7} />
    </mesh>
  );
}

/** A rod between two points (lamp arms). */
function Link({ a, b, r = 0.006, c = "#23252a" }: { a: Vec3; b: Vec3; r?: number; c?: string }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a);
    const B = new THREE.Vector3(...b);
    const dir = B.clone().sub(A);
    const len = dir.length();
    return {
      len,
      pos: A.clone().add(B).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r, r, len, 10]} />
      <meshStandardMaterial color={c} metalness={0.8} roughness={0.35} />
    </mesh>
  );
}

/** Shared hue-cycling material for RGB hardware. */
function useRgb(speed = 0.12, offset = 0.14) {
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    mats.current.forEach((m, i) => {
      if (!m) return;
      m.color.setHSL((t + i * offset) % 1, 0.9, 0.55);
      m.emissive.setHSL((t + i * offset) % 1, 1, 0.5);
    });
  });
  return (i: number) => (m: THREE.MeshStandardMaterial | null) => {
    mats.current[i] = m;
  };
}

/* ------------------------------------------------------------------ */
/* Desk                                                                */
/* ------------------------------------------------------------------ */

function DeskFurniture() {
  const wood = woodTexture("walnut", [24, 38, 22], [1, 1], 3);
  const D = { x: -1.0, z: -2.04, w: 1.8, d: 0.72 };
  return (
    <group>
      <RBox p={[D.x, 0.73, D.z]} s={[D.w, 0.04, D.d]} c="#ffffff" map={wood} rough={0.5} r={0.012} />
      {[D.x - D.w / 2 + 0.08, D.x + D.w / 2 - 0.08].map((x, i) => (
        <group key={i}>
          <RBox p={[x, 0.36, D.z - 0.24]} s={[0.04, 0.72, 0.04]} c="#1a1a1c" metal={0.7} rough={0.4} r={0.004} />
          <RBox p={[x, 0.36, D.z + 0.24]} s={[0.04, 0.72, 0.04]} c="#1a1a1c" metal={0.7} rough={0.4} r={0.004} />
          <RBox p={[x, 0.7, D.z]} s={[0.04, 0.03, 0.56]} c="#1a1a1c" metal={0.7} rough={0.4} r={0.004} />
          <RBox p={[x, 0.03, D.z]} s={[0.05, 0.025, 0.62]} c="#1a1a1c" metal={0.7} rough={0.4} r={0.004} />
        </group>
      ))}
      <RBox p={[D.x, 0.5, D.z - 0.3]} s={[D.w - 0.2, 0.02, 0.03]} c="#1a1a1c" metal={0.7} rough={0.4} r={0.004} />
      <RBox p={[D.x, 0.66, D.z - 0.25]} s={[1.1, 0.05, 0.1]} c="#222" metal={0.5} rough={0.5} r={0.005} />
      <group position={[D.x + 0.55, 0, D.z + 0.02]}>
        <RBox p={[0, 0.3, 0]} s={[0.4, 0.5, 0.52]} c="#2a2a2d" rough={0.55} r={0.008} />
        {[0.46, 0.3, 0.14].map((y, i) => (
          <group key={i}>
            <RBox p={[0, y, 0.265]} s={[0.37, 0.14, 0.012]} c="#34353a" rough={0.5} r={0.006} />
            <RBox p={[0, y + 0.03, 0.28]} s={[0.12, 0.012, 0.014]} c="#b8b8b8" metal={0.9} rough={0.28} r={0.005} />
          </group>
        ))}
      </group>
      <RBox p={[D.x - 0.4, 0.06, -2.3]} s={[0.3, 0.035, 0.06]} c="#e9e9e9" rough={0.5} r={0.008} />
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} p={[D.x - 0.5 + i * 0.06, 0.081, -2.3]} s={[0.025, 0.002, 0.03]} c="#222" />
      ))}
      <RBox p={[D.x - 0.4 + 0.12, 0.081, -2.3]} s={[0.012, 0.004, 0.012]} c="#e03030" emissive="#ff3030" ei={0.8} r={0.002} />
      <Cable pts={[[D.x - 0.25, 0.06, -2.3], [-0.5, 0.05, -2.33], [0.2, 0.03, -2.35], [0.4, 0.2, -2.385]]} r={0.005} c="#eeeeee" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Monitors                                                            */
/* ------------------------------------------------------------------ */

function Monitors() {
  const ide = useIdeScreen();
  const arcade = useArcadeScreen();
  const alu = "#b9bcc2";
  return (
    <group>
      {/* main 27": click → projects */}
      <Hot id="work" label="Projects" labelPos={[-1.0, 1.4, -2.2]}>
        <group position={[-1.0, 0.75, -2.2]}>
          <RBox p={[0, 0.006, 0.07]} s={[0.26, 0.012, 0.19]} c={alu} metal={0.85} rough={0.35} r={0.005} />
          <RBox p={[0, 0.12, 0.02]} s={[0.045, 0.22, 0.02]} c={alu} metal={0.85} rough={0.35} r={0.004} />
          <RBox p={[0, 0.3, 0]} s={[0.62, 0.36, 0.018]} c="#0d0d0f" rough={0.35} r={0.008} />
          <mesh position={[0, 0.3, 0.0097]}>
            <planeGeometry args={[0.6, 0.34]} />
            <meshBasicMaterial map={ide} toneMapped={false} />
          </mesh>
          <Box p={[0, 0.115, 0.0099]} s={[0.04, 0.006, 0.001]} c="#333" shadow={false} />
        </group>
      </Hot>
      {/* portrait 24" arcade monitor, angled toward the chair: click → play Snake */}
      <Hot id="game" label="Play Snake" labelPos={[-0.34, 1.5, -2.15]}>
        <group position={[-0.34, 0.75, -2.15]} rotation={[0, -0.38, 0]}>
          <RBox p={[0, 0.006, 0.05]} s={[0.22, 0.012, 0.16]} c={alu} metal={0.85} rough={0.35} r={0.005} />
          <RBox p={[0, 0.17, 0.0]} s={[0.04, 0.3, 0.02]} c={alu} metal={0.85} rough={0.35} r={0.004} />
          <RBox p={[0, 0.33, 0.02]} s={[0.31, 0.55, 0.018]} c="#0d0d0f" rough={0.35} r={0.008} />
          <mesh position={[0, 0.33, 0.0297]}>
            <planeGeometry args={[0.29, 0.52]} />
            <meshBasicMaterial map={arcade} toneMapped={false} />
          </mesh>
        </group>
      </Hot>
      <Cable pts={[[-1.0, 1.0, -2.21], [-1.0, 0.85, -2.3], [-1.3, 0.76, -2.33], [-1.6, 0.8, -2.28]]} />
      <Cable pts={[[-0.34, 0.95, -2.17], [-0.36, 0.78, -2.3], [-0.9, 0.76, -2.35], [-1.6, 0.82, -2.3]]} />
    </group>
  );
}

/** Sticky notes on the wall above the monitors, each saying hello in another language. */
function Stickies() {
  const notes: { p: Vec3; rot: number; text: string; f: string; bg: string }[] = [
    { p: [-1.42, 1.5, -2.385], rot: 0.08, text: "Hola", f: "latin", bg: "#ffe56b" },
    { p: [-1.27, 1.43, -2.385], rot: -0.12, text: "你好", f: "sc", bg: "#ff9ec1" },
    { p: [-0.72, 1.48, -2.385], rot: 0.1, text: "مرحبا", f: "arabic", bg: "#9fe0a4" },
    { p: [-0.57, 1.41, -2.385], rot: -0.07, text: "Bonjour", f: "latin", bg: "#9ccfff" },
  ];
  return (
    <group>
      {notes.map((n) => (
        <mesh key={n.text} position={n.p} rotation={[0, 0, n.rot]}>
          <planeGeometry args={[0.075, 0.075]} />
          <meshStandardMaterial map={stickyTexture(n.text, n.f, n.bg)} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Keyboard: every real key press animates the matching keycap         */
/* ------------------------------------------------------------------ */

function Keyboard() {
  const keys = useRef<THREE.InstancedMesh>(null);
  const space = useRef<THREE.Mesh>(null);
  const rgb = useRgb(0.1);
  const layout = useMemo(() => {
    const out: { x: number; z: number; accent: boolean }[] = [];
    const rows = [14, 14, 14, 13, 11];
    const pitch = 0.0185;
    rows.forEach((n, r) => {
      const off = (n - 1) / 2;
      for (let i = 0; i < n; i++) out.push({ x: (i - off) * pitch, z: (r - 2) * pitch, accent: (r === 0 && i === 0) || (r === 3 && i === n - 1) });
    });
    return out;
  }, []);
  const depth = useRef(new Float32Array(layout.length));
  const obj = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const m = keys.current;
    if (!m) return;
    const col = new THREE.Color();
    layout.forEach((k, i) => {
      obj.position.set(k.x, 0, k.z);
      obj.updateMatrix();
      m.setMatrixAt(i, obj.matrix);
      col.set(k.accent ? LIME : (i + Math.floor(i / 14)) % 5 === 0 ? "#cfd2d6" : "#e8eaed");
      m.setColorAt(i, col);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [layout, obj]);

  useFrame((_, dt) => {
    const m = keys.current;
    if (!m) return;
    let dirty = false;
    const d = depth.current;
    for (let i = 0; i < layout.length; i++) {
      const target = pressed.has(KEY_CODES[i]) ? -0.0045 : 0;
      if (Math.abs(d[i] - target) > 0.00008) {
        d[i] += (target - d[i]) * Math.min(1, dt * 36);
        obj.position.set(layout[i].x, d[i], layout[i].z);
        obj.updateMatrix();
        m.setMatrixAt(i, obj.matrix);
        dirty = true;
      }
    }
    if (dirty) m.instanceMatrix.needsUpdate = true;
    if (space.current) space.current.position.y = 0.0265 + (pressed.has("Space") ? -0.0045 : 0);
  });

  return (
    <Hot id="game" label="Play Snake" labelPos={[-1.0, 1.0, -1.86]}>
      <group position={[-1.0, 0.752, -1.86]}>
        <mesh position={[0, 0.0005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.31, 0.15]} />
          <meshStandardMaterial ref={rgb(0)} color="#d0ff3e" emissive="#d0ff3e" emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        <RBox p={[0, 0.011, 0]} s={[0.29, 0.02, 0.125]} c="#25262a" metal={0.6} rough={0.4} r={0.008} />
        <instancedMesh ref={keys} args={[undefined, undefined, layout.length]} position={[0, 0.0265, -0.003]} castShadow>
          <boxGeometry args={[0.0158, 0.008, 0.0158]} />
          <meshStandardMaterial roughness={0.45} />
        </instancedMesh>
        <mesh ref={space} position={[0, 0.0265, 0.052]} castShadow>
          <boxGeometry args={[0.1, 0.008, 0.0158]} />
          <meshStandardMaterial color="#e8eaed" roughness={0.45} />
        </mesh>
        <Cable pts={[[0, 0.012, -0.063], [0, 0.003, -0.12], [-0.2, 0.003, -0.28], [-0.7, 0.003, -0.4]]} r={0.0025} c="#222" />
      </group>
    </Hot>
  );
}

function Mouse() {
  return (
    <group position={[-0.62, 0.752, -1.9]} rotation={[0, 0.12, 0]}>
      <RBox p={[0, 0.014, 0]} s={[0.062, 0.028, 0.108]} c="#202226" rough={0.35} r={0.014} />
      <RBox p={[0, 0.029, -0.02]} s={[0.006, 0.004, 0.03]} c="#d0ff3e" emissive="#d0ff3e" ei={0.7} r={0.002} />
      <Box p={[0, 0.0285, -0.012]} s={[0.012, 0.002, 0.02]} c="#444" />
    </group>
  );
}

function DeskMat() {
  return (
    <group position={[-0.93, 0.7515, -1.9]}>
      <RBox p={[0, 0, 0]} s={[0.82, 0.003, 0.34]} c="#202226" rough={0.95} r={0.0012} recv />
      <Box p={[0, 0.0017, 0.17]} s={[0.82, 0.0006, 0.004]} c="#d0ff3e" shadow={false} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* PC tower: tempered glass, motherboard, GPU, AIO, RAM, RGB fans      */
/* ------------------------------------------------------------------ */

function Fan({ p, r = 0.058, rotY = 0, rgb }: { p: Vec3; r?: number; rotY?: number; rgb: (m: THREE.MeshStandardMaterial | null) => void }) {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 9;
  });
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <mesh>
        <torusGeometry args={[r, 0.0045, 8, 40]} />
        <meshStandardMaterial ref={rgb} color="#ff5aa0" emissive="#ff5aa0" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      <Cyl p={[0, 0, 0]} r={r + 0.004} h={0.025} rot={[Math.PI / 2, 0, 0]} c="#16171a" rough={0.5} seg={32} open />
      <group ref={blades}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} rotation={[0, 0, (i / 9) * Math.PI * 2]}>
            <boxGeometry args={[0.012, r * 0.88, 0.003]} />
            <meshStandardMaterial color="#1c1d21" roughness={0.5} transparent opacity={0.9} />
          </mesh>
        ))}
        <Cyl p={[0, 0, 0]} r={0.016} h={0.012} rot={[Math.PI / 2, 0, 0]} c="#0f1013" rough={0.4} seg={16} />
      </group>
    </group>
  );
}

function PCTower() {
  const rgb = useRgb(0.1, 0.09);
  return (
    <group position={[-1.74, 0.77 + 0.24, -2.12]}>
      <RBox p={[0, 0, 0]} s={[0.23, 0.48, 0.46]} c="#16171a" metal={0.4} rough={0.5} r={0.008} />
      <Box p={[-0.1, 0, -0.01]} s={[0.012, 0.44, 0.42]} c="#0c0d10" rough={0.8} />
      <Box p={[-0.088, 0.02, -0.04]} s={[0.006, 0.31, 0.27]} c="#1a1f27" rough={0.6} />
      {[-0.12, -0.04, 0.04, 0.12].map((y, i) => (
        <Box key={i} p={[-0.082, y + 0.04, -0.09]} s={[0.004, 0.012, 0.19]} c="#2a323d" rough={0.5} shadow={false} />
      ))}
      <RBox p={[-0.08, 0.14, -0.1]} s={[0.025, 0.07, 0.1]} c="#2c2e33" metal={0.7} rough={0.4} r={0.004} />
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[-0.075, 0.095, 0.03 + i * 0.016]}>
          <RBox p={[0, 0, 0]} s={[0.012, 0.135, 0.008]} c="#202226" metal={0.6} rough={0.4} r={0.002} />
          <mesh position={[0.0065, 0.062, 0]}>
            <boxGeometry args={[0.002, 0.012, 0.007]} />
            <meshStandardMaterial ref={rgb(4 + i)} color="#d0ff3e" emissive="#d0ff3e" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group position={[-0.07, 0.115, -0.1]}>
        <Cyl p={[0, 0, 0]} r={0.034} h={0.034} rot={[0, 0, Math.PI / 2]} c="#202226" metal={0.6} rough={0.35} seg={28} />
        <mesh position={[0.018, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.026, 0.003, 8, 32]} />
          <meshStandardMaterial ref={rgb(8)} color="#ff5aa0" emissive="#ff5aa0" emissiveIntensity={2} toneMapped={false} />
        </mesh>
        <Cyl p={[0.018, 0, 0]} r={0.02} h={0.002} rot={[0, 0, Math.PI / 2]} c="#0c0d10" rough={0.3} metal={0.8} seg={20} />
      </group>
      <Cable pts={[[-0.07, 0.14, -0.12], [-0.03, 0.18, -0.15], [-0.04, 0.215, -0.1]]} r={0.009} c="#101114" />
      <Cable pts={[[-0.07, 0.14, -0.08], [-0.02, 0.19, -0.04], [-0.04, 0.215, 0.0]]} r={0.009} c="#101114" />
      <RBox p={[-0.02, 0.222, -0.02]} s={[0.12, 0.022, 0.28]} c="#1b1c20" metal={0.5} rough={0.5} r={0.004} />
      <group position={[-0.03, -0.045, 0.02]}>
        <RBox p={[0, 0, 0]} s={[0.12, 0.05, 0.3]} c="#1d1e22" metal={0.65} rough={0.4} r={0.006} />
        <mesh position={[0.061, 0, 0]}>
          <boxGeometry args={[0.002, 0.012, 0.16]} />
          <meshStandardMaterial ref={rgb(9)} color="#d0ff3e" emissive="#d0ff3e" emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
        <Box p={[-0.01, -0.03, 0]} s={[0.1, 0.012, 0.29]} c="#101114" metal={0.6} />
        <Cable pts={[[0.05, 0.03, 0.14], [0.08, 0.1, 0.12], [0.06, 0.15, 0.08]]} r={0.005} c="#0b0b0c" />
      </group>
      <RBox p={[-0.02, -0.205, 0]} s={[0.17, 0.06, 0.4]} c="#0f1013" metal={0.3} rough={0.6} r={0.004} />
      {[0.14, 0, -0.14].map((y, i) => (
        <Fan key={i} p={[0, y, 0.205]} r={0.05} rgb={rgb(i)} />
      ))}
      <Fan p={[0, 0.12, -0.215]} r={0.045} rgb={rgb(3)} />
      <mesh position={[0.1165, 0, 0]}>
        <boxGeometry args={[0.003, 0.46, 0.44]} />
        <meshPhysicalMaterial color="#5a6a78" transparent opacity={0.16} roughness={0.05} metalness={0.1} envMapIntensity={2} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, 0.231]}>
        <boxGeometry args={[0.21, 0.46, 0.003]} />
        <meshPhysicalMaterial color="#3a4450" transparent opacity={0.28} roughness={0.08} metalness={0.1} envMapIntensity={1.6} />
      </mesh>
      {[[-0.09, -0.19], [0.09, -0.19], [-0.09, 0.19], [0.09, 0.19]].map(([x, z], i) => (
        <Cyl key={i} p={[x, -0.246, z]} r={0.012} h={0.012} c="#0b0b0c" rough={0.9} seg={10} />
      ))}
      <Cyl p={[0.0, 0.236, 0.2]} r={0.009} h={0.008} c="#cfd2d6" metal={0.9} rough={0.3} seg={16} />
      <Cable pts={[[-0.04, -0.1, -0.23], [-0.08, -0.14, -0.3], [-0.12, -0.2, -0.4]]} r={0.01} c="#111" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Speakers: click to play lo-fi; the woofers pump with the bass       */
/* ------------------------------------------------------------------ */

function Speaker({ x }: { x: number }) {
  const woofer = useRef<THREE.Group>(null);
  const tweeter = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const lv = musicLevel();
    const t = clock.getElapsedTime();
    if (woofer.current) woofer.current.scale.setScalar(1 + lv * 0.28 + Math.sin(t * 40) * lv * 0.03);
    if (tweeter.current) tweeter.current.scale.setScalar(1 + lv * 0.15);
  });
  return (
    <group position={[x, 0.75, -2.22]}>
      <RBox p={[0, 0.1, 0]} s={[0.1, 0.2, 0.13]} c="#1d1e22" rough={0.6} r={0.008} />
      <group ref={woofer} position={[0, 0.06, 0.066]}>
        <Cyl p={[0, 0, 0]} r={0.032} h={0.006} rot={[Math.PI / 2, 0, 0]} c="#0c0c0e" rough={0.5} seg={24} />
        <Cyl p={[0, 0, 0.004]} r={0.012} h={0.006} rot={[Math.PI / 2, 0, 0]} c="#2b2c31" rough={0.4} seg={16} />
      </group>
      <group ref={tweeter} position={[0, 0.15, 0.066]}>
        <Cyl p={[0, 0, 0]} r={0.013} h={0.005} rot={[Math.PI / 2, 0, 0]} c="#0c0c0e" rough={0.5} seg={16} />
      </group>
    </group>
  );
}

function Speakers() {
  return (
    <Hot id="music" label="Play music" labelPos={[-1.0, 1.1, -2.22]}>
      <group>
        <Speaker x={-1.43} />
        <Speaker x={-0.6} />
      </group>
    </Hot>
  );
}

function Headphones() {
  return (
    <group position={[-0.2, 0.75, -1.92]}>
      <Cyl p={[0, 0.005, 0]} r={0.05} h={0.01} c="#d0d3d8" metal={0.9} rough={0.3} seg={24} />
      <Cyl p={[0, 0.12, 0]} r={0.008} h={0.24} c="#d0d3d8" metal={0.9} rough={0.3} seg={12} />
      <mesh position={[0, 0.235, 0]} castShadow>
        <torusGeometry args={[0.085, 0.009, 10, 32, Math.PI]} />
        <meshStandardMaterial color="#1d1e22" roughness={0.6} />
      </mesh>
      {[-0.085, 0.085].map((x, i) => (
        <group key={i}>
          <RBox p={[x, 0.2, 0]} s={[0.034, 0.075, 0.07]} c="#25262b" rough={0.45} r={0.014} />
          <RBox p={[x * 1.28, 0.2, 0]} s={[0.012, 0.07, 0.062]} c="#d0ff3e" rough={0.4} r={0.005} />
        </group>
      ))}
    </group>
  );
}

function Mug() {
  const steam = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    steam.current.forEach((m, i) => {
      if (!m) return;
      const k = (t * 0.35 + i / 3) % 1;
      m.position.set(Math.sin(k * 7 + i) * 0.012, 0.1 + k * 0.16, Math.cos(k * 5 + i) * 0.01);
      m.scale.setScalar(0.5 + k * 1.6);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.22;
    });
  });
  return (
    <group position={[-1.5, 0.75, -1.8]}>
      <Cyl p={[0, 0.045, 0]} r={0.043} h={0.09} c="#f2efe6" rough={0.28} seg={32} />
      <Cyl p={[0, 0.088, 0]} r={0.037} h={0.004} c="#3a2418" rough={0.15} seg={32} />
      <mesh position={[0.05, 0.047, 0]} castShadow>
        <torusGeometry args={[0.022, 0.006, 8, 18, Math.PI]} />
        <meshStandardMaterial color="#f2efe6" roughness={0.28} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => { steam.current[i] = m; }}>
          <sphereGeometry args={[0.015, 10, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.2} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Notebook() {
  return (
    <Hot id="tasks" label="To-do notebook" labelPos={[-0.36, 0.95, -1.75]}>
      <group position={[-0.36, 0.752, -1.75]} rotation={[0, 0.35, 0]}>
        <RBox p={[0, 0.008, 0]} s={[0.15, 0.016, 0.21]} c="#c9d86a" rough={0.8} r={0.004} />
        <Box p={[0.004, 0.0165, 0]} s={[0.138, 0.002, 0.198]} c="#f3efe2" rough={0.9} shadow={false} />
        {[-0.07, -0.045, -0.02, 0.005, 0.03, 0.055, 0.08].map((z) => (
          <Box key={z} p={[0.004, 0.0178, z]} s={[0.12, 0.0004, 0.0012]} c="#a7a79c" shadow={false} />
        ))}
        <Box p={[-0.072, 0.0178, 0]} s={[0.002, 0.0006, 0.198]} c="#e07070" shadow={false} />
        <Cyl p={[0.1, 0.01, 0.02]} r={0.0045} h={0.14} rot={[Math.PI / 2, 0, 0.1]} c="#1d1e22" metal={0.5} rough={0.4} seg={10} />
        <Cyl p={[0.1, 0.01, 0.0]} r={0.0048} h={0.02} rot={[Math.PI / 2, 0, 0.1]} c="#d0ff3e" rough={0.4} seg={10} />
      </group>
    </Hot>
  );
}

/** Articulated desk lamp: click to switch it on/off (spot light + glowing bulb ease in and out). */
function DeskLamp() {
  const { lamps } = useRoom();
  const light = useRef<THREE.SpotLight>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const lv = useRef(0);
  useFrame((_, dt) => {
    lv.current += ((lamps.current.desk ? 1 : 0) - lv.current) * Math.min(1, dt * 7);
    if (light.current) light.current.intensity = 0.05 + lv.current * 16;
    if (bulb.current) bulb.current.emissiveIntensity = 0.15 + lv.current * 4.5;
  });
  return (
    <Hot id="lampDesk" label="Desk lamp" labelPos={[-0.14, 1.35, -2.3]}>
      <group position={[-0.14, 0.75, -2.3]}>
        <Cyl p={[0, 0.01, 0]} r={0.065} h={0.02} c="#1d1e22" metal={0.7} rough={0.4} seg={28} />
        <Link a={[0, 0.02, 0]} b={[0.05, 0.33, 0]} />
        <Sphere p={[0.05, 0.33, 0]} r={0.013} c="#d0ff3e" rough={0.4} seg={12} />
        <Link a={[0.05, 0.33, 0]} b={[-0.14, 0.52, 0.01]} />
        <Sphere p={[-0.14, 0.52, 0.01]} r={0.011} c="#d0ff3e" rough={0.4} seg={12} />
        <group position={[-0.17, 0.5, 0.01]} rotation={[0, 0, -0.6]}>
          <Cyl p={[0, 0, 0]} r={[0.022, 0.055]} h={0.09} c="#d0ff3e" metal={0.4} rough={0.35} seg={28} open side={THREE.DoubleSide} />
          <mesh position={[0, -0.03, 0]}>
            <sphereGeometry args={[0.02, 14, 14]} />
            <meshStandardMaterial ref={bulb} color="#fff1cf" emissive="#ffc46b" emissiveIntensity={0.15} toneMapped={false} />
          </mesh>
        </group>
        <spotLight ref={light} position={[-0.2, 0.46, 0.01]} angle={0.75} penumbra={0.7} intensity={0.05} distance={3} color="#ffd9a8" target={target} />
        <primitive object={target} position={[-0.6, 0, 0.3]} />
      </group>
    </Hot>
  );
}

/* ------------------------------------------------------------------ */
/* Wall: shelf + LED strip, posters, certificate                       */
/* ------------------------------------------------------------------ */

function Shelf() {
  const { night } = useRoom();
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.PointLight>(null);
  const wood = woodTexture("walnut", [24, 38, 22], [1, 1], 3);
  useFrame(() => {
    if (led.current) led.current.emissiveIntensity = 1.2 + night.current * 2.6;
    if (glow.current) glow.current.intensity = 0.4 + night.current * 2.4;
  });
  return (
    <group position={[-1.0, 1.72, -2.28]}>
      <RBox p={[0, 0, 0]} s={[1.4, 0.03, 0.2]} c="#ffffff" map={wood} rough={0.5} r={0.008} />
      {[-0.55, 0.55].map((x) => (
        <RBox key={x} p={[x, -0.04, -0.06]} s={[0.02, 0.07, 0.08]} c="#1a1a1c" metal={0.7} rough={0.4} r={0.003} />
      ))}
      <mesh position={[0, -0.02, 0.07]}>
        <boxGeometry args={[1.36, 0.006, 0.012]} />
        <meshStandardMaterial ref={led} color="#fff3d2" emissive="#ffb86b" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
      <pointLight ref={glow} position={[0, -0.12, 0.25]} intensity={0.4} distance={1.6} color="#ffb86b" />
      <group position={[-0.5, 0.02, 0]}>
        <Box p={[0, 0.012, 0]} s={[0.2, 0.024, 0.14]} c="#2f4a6b" rough={0.7} />
        <Box p={[0.005, 0.034, 0]} s={[0.18, 0.02, 0.13]} c="#b5543b" rough={0.7} />
        <Box p={[-0.004, 0.054, 0]} s={[0.16, 0.018, 0.12]} c="#3d6b52" rough={0.7} />
      </group>
      <group position={[-0.2, 0.015, 0.01]}>
        <RBox p={[0, 0.045, 0]} s={[0.06, 0.07, 0.05]} c="#e8e5dc" rough={0.45} r={0.008} />
        <RBox p={[0, 0.105, 0]} s={[0.05, 0.045, 0.045]} c="#e8e5dc" rough={0.45} r={0.008} />
        <Box p={[-0.012, 0.108, 0.023]} s={[0.01, 0.01, 0.003]} c="#d0ff3e" emissive="#d0ff3e" ei={1.6} shadow={false} />
        <Box p={[0.012, 0.108, 0.023]} s={[0.01, 0.01, 0.003]} c="#d0ff3e" emissive="#d0ff3e" ei={1.6} shadow={false} />
        <Cyl p={[0, 0.138, 0]} r={0.002} h={0.025} c="#444" seg={6} />
        <Sphere p={[0, 0.152, 0]} r={0.006} c="#e03030" seg={8} />
      </group>
      <group position={[0.15, 0.015, 0.01]}>
        <Cyl p={[0, 0.03, 0]} r={[0.045, 0.036]} h={0.06} c="#9a9a96" rough={0.95} seg={20} />
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.4) * 0.025, 0.075 + (i % 3) * 0.01, Math.sin(i * 2.4) * 0.025]} rotation={[Math.sin(i * 2.4) * 0.8, 0, -Math.cos(i * 2.4) * 0.8]} scale={[1, 1.9, 0.7]} castShadow>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color={i % 2 ? "#6fa58a" : "#8cbf9f"} roughness={0.7} />
          </mesh>
        ))}
      </group>
      <group position={[0.42, 0.015, 0.0]} rotation={[-0.12, -0.2, 0]}>
        <RBox p={[0, 0.055, 0]} s={[0.1, 0.11, 0.012]} c="#1b1b1b" rough={0.4} r={0.003} />
        <mesh position={[0, 0.055, 0.0065]}>
          <planeGeometry args={[0.085, 0.095]} />
          <meshStandardMaterial map={posterTexture("sunset")} roughness={0.4} />
        </mesh>
      </group>
      <group position={[0.58, 0.015, 0.02]}>
        <Cyl p={[0, 0.04, 0]} r={0.03} h={0.08} c="#d0ff3e" rough={0.4} seg={20} />
        {[0, 1, 2, 3].map((i) => (
          <Cyl key={i} p={[Math.cos(i * 1.7) * 0.01, 0.1, Math.sin(i * 1.7) * 0.01]} r={0.003} h={0.12} rot={[Math.sin(i * 1.7) * 0.18, 0, Math.cos(i * 1.7) * 0.18]} c={["#d33", "#1f4fd6", "#111", "#fff"][i]} seg={6} />
        ))}
      </group>
    </group>
  );
}

export function Frame({ p, s, art, rotZ = 0, side = "back", gold = false }: { p: Vec3; s: [number, number]; art: THREE.Texture; rotZ?: number; side?: "back" | "left"; gold?: boolean }) {
  const rot: Vec3 = side === "left" ? [0, Math.PI / 2, rotZ] : [0, 0, rotZ];
  const fc = gold ? "#b99a4b" : "#16161a";
  return (
    <group position={p} rotation={rot}>
      <RBox p={[0, 0, 0]} s={[s[0], s[1], 0.03]} c={fc} metal={gold ? 0.8 : 0} rough={gold ? 0.35 : 0.45} r={0.004} />
      <Box p={[0, 0, 0.0155]} s={[s[0] - 0.04, s[1] - 0.04, 0.002]} c="#f6f3ea" rough={0.9} shadow={false} />
      <mesh position={[0, 0, 0.0172]}>
        <planeGeometry args={[s[0] - 0.09, s[1] - 0.09]} />
        <meshStandardMaterial map={art} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.0185]}>
        <planeGeometry args={[s[0] - 0.04, s[1] - 0.04]} />
        <meshPhysicalMaterial transparent opacity={0.06} roughness={0.05} envMapIntensity={2} />
      </mesh>
    </group>
  );
}

function WallArt() {
  return (
    <group>
      <Frame p={[-1.55, 2.28, -2.385]} s={[0.4, 0.54]} art={posterTexture("mountain")} />
      <Frame p={[-0.5, 2.28, -2.385]} s={[0.4, 0.54]} art={posterTexture("code")} />
      <Hot id="experience" label="Experience" labelPos={[0.4, 1.9, -2.3]}>
        <Frame p={[0.4, 1.58, -2.385]} s={[0.36, 0.48]} art={certificateTexture()} gold />
      </Hot>
    </group>
  );
}

export default function DeskSetup() {
  return (
    <group>
      <DeskFurniture />
      <DeskMat />
      <Monitors />
      <Stickies />
      <Keyboard />
      <Mouse />
      <PCTower />
      <Speakers />
      <Headphones />
      <Mug />
      <Notebook />
      <DeskLamp />
      <Shelf />
      <WallArt />
    </group>
  );
}
