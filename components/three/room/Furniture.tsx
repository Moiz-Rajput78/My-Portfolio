"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Frame } from "./Desk";
import { Box, Cyl, Hot, LIME, RBox, Sphere, rand, useRoom, type Vec3 } from "./kit";
import { canvasTex, fabricTexture, globeTexture, once, pagesTexture, posterTexture, rugTexture, spineTexture, woodTexture } from "./textures";

/* ------------------------------------------------------------------ */
/* Rug                                                                 */
/* ------------------------------------------------------------------ */

export function Rug() {
  const tex = rugTexture();
  return (
    <group position={[0.2, 0, 0.5]}>
      <RBox p={[0, 0.006, 0]} s={[2.6, 0.012, 1.8]} c="#d9d0bb" rough={1} r={0.004} shadow={false} />
      <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.58, 1.78]} />
        <meshStandardMaterial map={tex} roughness={1} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Ergonomic desk chair                                                */
/* ------------------------------------------------------------------ */

export function Chair() {
  const ref = useRef<THREE.Group>(null);
  const fab = fabricTexture("chair", "#33363c", [3, 3]);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.5) * 0.1 + 0.2;
  });
  return (
    <group ref={ref} position={[-1.0, 0, -1.3]}>
      {/* star base with casters */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <RBox p={[0.14, 0.075, 0]} s={[0.3, 0.03, 0.04]} c="#1b1c1f" metal={0.5} rough={0.4} r={0.008} />
            <Cyl p={[0.28, 0.035, 0]} r={0.02} h={0.04} rot={[0, 0, Math.PI / 2]} c="#0d0d0e" rough={0.6} seg={14} />
            <Sphere p={[0.28, 0.03, 0]} r={0.03} c="#0d0d0e" rough={0.6} seg={14} />
          </group>
        );
      })}
      <Cyl p={[0, 0.095, 0]} r={0.04} h={0.04} c="#1b1c1f" metal={0.5} rough={0.4} seg={20} />
      <Cyl p={[0, 0.25, 0]} r={0.028} h={0.34} c="#9ea2a8" metal={0.9} rough={0.3} seg={16} />
      <Cyl p={[0, 0.2, 0]} r={0.045} h={0.2} c="#17181b" rough={0.5} seg={18} />
      {/* seat */}
      <RBox p={[0, 0.46, 0]} s={[0.5, 0.05, 0.5]} c="#17181b" rough={0.6} r={0.02} />
      <RBox p={[0, 0.505, -0.005]} s={[0.48, 0.055, 0.48]} c="#ffffff" map={fab} rough={0.95} r={0.025} />
      <Box p={[0, 0.482, 0.245]} s={[0.46, 0.004, 0.004]} c={LIME} shadow={false} />
      {/* back (mesh look) */}
      <group position={[0, 0.75, 0.24]} rotation={[0.12, 0, 0]}>
        <RBox p={[0, 0, 0]} s={[0.46, 0.5, 0.04]} c="#ffffff" map={fab} rough={0.95} r={0.02} />
        <RBox p={[0, 0.34, 0.01]} s={[0.28, 0.14, 0.05]} c="#ffffff" map={fab} rough={0.95} r={0.025} />
        <RBox p={[0, 0.34, -0.012]} s={[0.1, 0.03, 0.01]} c={LIME} rough={0.5} r={0.004} />
        <RBox p={[0, -0.05, -0.028]} s={[0.4, 0.2, 0.02]} c="#1b1c1f" rough={0.6} r={0.01} />
      </group>
      <RBox p={[0, 0.5, 0.2]} s={[0.05, 0.28, 0.04]} c="#17181b" rough={0.5} r={0.01} rot={[0.12, 0, 0]} />
      {/* armrests */}
      {[-0.27, 0.27].map((x) => (
        <group key={x}>
          <RBox p={[x, 0.63, 0.04]} s={[0.035, 0.2, 0.035]} c="#17181b" rough={0.5} r={0.008} />
          <RBox p={[x, 0.735, 0.0]} s={[0.07, 0.03, 0.26]} c="#202226" rough={0.7} r={0.012} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Bookshelf with ~70 books and decor                                  */
/* ------------------------------------------------------------------ */

const BOOK_COLORS = ["#1f2a44", "#7a2f2f", "#2f5442", "#b8892e", "#e8e0cc", "#161616", "#2d6a76", "#6a4a7a", "#a64b2a", "#4a4f57", "#c9d86a", "#8a8f6a"];

function Book({ p, s, color, lean = 0 }: { p: Vec3; s: Vec3; color: string; lean?: number }) {
  // s = [depth(x), height(y), thickness(z)]; the spine faces +x (into the room)
  const spine = spineTexture();
  const pages = pagesTexture();
  const [d, h, w] = s;
  return (
    <group position={p} rotation={[0, 0, lean]}>
      <Box p={[-0.002, 0, 0]} s={[d - 0.006, h - 0.012, w - 0.008]} c="#ffffff" map={pages} rough={0.9} shadow={false} />
      <Box p={[d / 2 - 0.0015, 0, 0]} s={[0.004, h, w]} c={color} map={spine} rough={0.65} />
      <Box p={[0, 0, -w / 2 + 0.002]} s={[d, h, 0.004]} c={color} rough={0.7} />
      <Box p={[0, 0, w / 2 - 0.002]} s={[d, h, 0.004]} c={color} rough={0.7} />
      <Box p={[0, h / 2 - 0.002, 0]} s={[d, 0.004, w]} c={color} rough={0.7} shadow={false} />
      <Box p={[0, -h / 2 + 0.002, 0]} s={[d, 0.004, w]} c={color} rough={0.7} shadow={false} />
    </group>
  );
}

const SHELF_Y = [0.04, 0.39, 0.74, 1.09, 1.44, 1.79];
const SHELF_H = 0.32;

function ShelfBooks() {
  const books = useMemo(() => {
    const out: { p: Vec3; s: Vec3; color: string; lean: number }[] = [];
    // z range of a compartment is -1.07 … -0.13 (centre -0.6); decor reserves space on some rows
    const reserve: Record<number, number> = { 0: 0.22, 1: 0.3, 2: 0.18, 3: 0.2, 4: 0.28, 5: 0.15 };
    SHELF_Y.forEach((y, row) => {
      let z = -1.065;
      const end = -0.135 - reserve[row];
      let n = 0;
      while (z < end - 0.03) {
        const w = 0.024 + rand(row * 31 + n * 7) * 0.026;
        const h = 0.2 + rand(row * 17 + n * 3) * (SHELF_H - 0.22);
        const d = 0.2 + rand(row * 11 + n) * 0.06;
        const color = BOOK_COLORS[Math.floor(rand(row * 7 + n * 5) * BOOK_COLORS.length)];
        const lean = rand(row * 3 + n * 13) > 0.93 ? 0.22 : 0;
        out.push({ p: [-2.8 + 0.03 + 0.14, y + 0.0125 + h / 2, z + w / 2], s: [d, h, w], color, lean });
        z += w + 0.002 + (lean ? 0.06 : 0);
        n++;
      }
    });
    return out;
  }, []);
  return (
    <group>
      {books.map((b, i) => (
        <Book key={i} p={b.p} s={b.s} color={b.color} lean={b.lean} />
      ))}
    </group>
  );
}

function ShelfDecor() {
  const globe = globeTexture();
  const photo = posterTexture("sunset");
  const x = -2.8 + 0.17;
  const zEnd = -0.135;
  return (
    <group>
      {/* row 0: tall vase-like floor basket + a stack of magazines */}
      <group position={[x, SHELF_Y[0] + 0.0125, zEnd - 0.1]}>
        <Cyl p={[0, 0.09, 0]} r={[0.09, 0.07]} h={0.18} c="#a37b4f" rough={0.9} seg={22} />
        <Cyl p={[0, 0.185, 0]} r={0.065} h={0.01} c="#3a2a1a" rough={0.9} seg={22} />
      </group>
      {/* row 1: globe on a stand */}
      <group position={[x, SHELF_Y[1] + 0.0125, zEnd - 0.15]}>
        <Cyl p={[0, 0.01, 0]} r={0.06} h={0.02} c="#1b1b1b" metal={0.6} rough={0.4} seg={24} />
        <Cyl p={[0, 0.07, 0]} r={0.006} h={0.12} c="#b99a4b" metal={0.9} rough={0.3} seg={10} />
        <mesh position={[0, 0.17, 0]} rotation={[0.4, 0, 0.4]} castShadow>
          <sphereGeometry args={[0.085, 32, 24]} />
          <meshStandardMaterial map={globe} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.17, 0]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.095, 0.004, 8, 40, Math.PI * 1.3]} />
          <meshStandardMaterial color="#b99a4b" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>
      {/* row 2: framed photo + small plant */}
      <group position={[x + 0.02, SHELF_Y[2] + 0.0125, zEnd - 0.1]} rotation={[0, 0.25, 0]}>
        <RBox p={[0, 0.085, 0]} s={[0.012, 0.17, 0.13]} c="#1b1b1b" rough={0.4} r={0.003} rot={[-0.1, 0, 0]} />
        <mesh position={[0.0065, 0.085, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.11, 0.15]} />
          <meshStandardMaterial map={photo} roughness={0.4} />
        </mesh>
      </group>
      {/* row 3: trophy */}
      <group position={[x, SHELF_Y[3] + 0.0125, zEnd - 0.1]}>
        <RBox p={[0, 0.015, 0]} s={[0.1, 0.03, 0.1]} c="#2a2a2a" rough={0.5} r={0.004} />
        <Cyl p={[0, 0.07, 0]} r={0.012} h={0.08} c="#d4af37" metal={1} rough={0.25} seg={14} />
        <Cyl p={[0, 0.15, 0]} r={[0.055, 0.025]} h={0.1} c="#d4af37" metal={1} rough={0.22} seg={22} open />
        <Sphere p={[0.06, 0.15, 0]} r={0.018} c="#d4af37" metal={1} rough={0.25} scale={[1, 1.4, 0.4]} seg={12} />
      </group>
      {/* row 4: little plant in a pot */}
      <group position={[x, SHELF_Y[4] + 0.0125, zEnd - 0.12]}>
        <Cyl p={[0, 0.05, 0]} r={[0.07, 0.05]} h={0.1} c="#e8e2d2" rough={0.85} seg={22} />
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.1) * 0.045, 0.14 + (i % 3) * 0.035, Math.sin(i * 2.1) * 0.045]} rotation={[Math.sin(i * 2.1) * 0.9, i, -Math.cos(i * 2.1) * 0.9]} scale={[1, 1.8, 0.45]} castShadow>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color={i % 2 ? "#3f8f62" : "#56a878"} roughness={0.7} />
          </mesh>
        ))}
      </group>
      {/* row 5: books lying flat on top */}
      <group position={[x, SHELF_Y[5] + 0.0125, zEnd - 0.07]}>
        <Box p={[0, 0.014, 0]} s={[0.24, 0.028, 0.16]} c="#7a2f2f" rough={0.7} />
        <Box p={[0.004, 0.04, 0]} s={[0.22, 0.024, 0.15]} c="#e8e0cc" rough={0.8} />
        <Box p={[-0.003, 0.064, 0]} s={[0.2, 0.022, 0.14]} c="#1f2a44" rough={0.7} />
      </group>
    </group>
  );
}

export function Bookshelf() {
  const wood = woodTexture("oak", [30, 45, 40], [1, 1], 17);
  const cx = -2.64;
  return (
    <Hot id="about" label="About me" labelPos={[-2.4, 2.25, -0.6]}>
      <group>
        {/* carcass */}
        {[-1.085, -0.115].map((z) => (
          <RBox key={z} p={[cx, 1.0, z]} s={[0.32, 2.0, 0.03]} c="#ffffff" map={wood} rough={0.55} r={0.004} />
        ))}
        {[...SHELF_Y.map((y) => y - 0.005), 1.995].map((y, i) => (
          <RBox key={i} p={[cx, y + 0.0125, -0.6]} s={[0.32, 0.025, 1.0]} c="#ffffff" map={wood} rough={0.55} r={0.004} />
        ))}
        <RBox p={[-2.787, 1.0, -0.6]} s={[0.012, 1.98, 0.97]} c="#d9cdb4" rough={0.8} r={0.002} />
        <ShelfBooks />
        <ShelfDecor />
      </group>
    </Hot>
  );
}

/* ------------------------------------------------------------------ */
/* Armchair, side table with phone, floor lamp                         */
/* ------------------------------------------------------------------ */

export function Armchair() {
  const fab = fabricTexture("arm", "#7a8f86", [3, 3]);
  const wood = woodTexture("oak", [30, 45, 40], [1, 1], 17);
  const f = { c: "#ffffff", map: fab, rough: 0.95 };
  return (
    <group position={[1.95, 0, 0.85]} rotation={[0, -Math.PI / 2 + 0.25, 0]}>
      {/* legs (tapered, splayed) */}
      {[
        [-0.3, -0.28],
        [0.3, -0.28],
        [-0.3, 0.28],
        [0.3, 0.28],
      ].map(([x, z], i) => (
        <Cyl key={i} p={[x, 0.1, z]} r={[0.025, 0.016]} h={0.2} rot={[z * 0.25, 0, -x * 0.25]} c="#ffffff" map={wood} rough={0.5} seg={12} />
      ))}
      <RBox p={[0, 0.24, 0]} s={[0.78, 0.1, 0.72]} c="#4a3a2a" rough={0.7} r={0.01} />
      {/* seat cushion */}
      <RBox p={[0, 0.34, 0.03]} s={[0.6, 0.14, 0.62]} r={0.05} {...f} />
      {/* back */}
      <RBox p={[0, 0.62, -0.3]} s={[0.78, 0.5, 0.14]} r={0.06} rot={[-0.14, 0, 0]} {...f} />
      <RBox p={[0, 0.5, -0.27]} s={[0.55, 0.3, 0.1]} r={0.05} rot={[-0.14, 0, 0]} c="#ffffff" map={fab} rough={0.95} />
      {/* arms */}
      {[-0.37, 0.37].map((x) => (
        <RBox key={x} p={[x, 0.44, 0.0]} s={[0.12, 0.3, 0.68]} r={0.05} {...f} />
      ))}
      {/* throw pillow + blanket */}
      <RBox p={[-0.18, 0.5, -0.12]} s={[0.3, 0.3, 0.09]} r={0.04} rot={[-0.35, 0.3, 0.2]} c={LIME} rough={0.95} />
      <RBox p={[0.3, 0.52, 0.02]} s={[0.16, 0.012, 0.56]} r={0.005} rot={[0, 0, 0.3]} c="#d9d0bb" rough={1} />
    </group>
  );
}

function phoneTexture() {
  return once("phone", () =>
    canvasTex(180, 390, (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#1b2a4a");
      bg.addColorStop(1, "#3a1f4a");
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.font = "300 64px sans-serif";
      g.fillText("9:41", w / 2, 120);
      g.font = "500 14px sans-serif";
      g.fillText("Monday, 1 December", w / 2, 150);
      // notification
      g.fillStyle = "rgba(255,255,255,.16)";
      g.beginPath();
      g.roundRect(14, 220, w - 28, 66, 14);
      g.fill();
      g.fillStyle = LIME;
      g.beginPath();
      g.arc(38, 253, 12, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#fff";
      g.textAlign = "left";
      g.font = "600 13px sans-serif";
      g.fillText("Fancy a chat?", 58, 248);
      g.font = "400 12px sans-serif";
      g.fillStyle = "#d9d9e6";
      g.fillText("Tap to book a call", 58, 266);
    })
  );
}

export function SideTable() {
  const wood = woodTexture("oak", [30, 45, 40], [1, 1], 17);
  const flame = useRef<THREE.MeshStandardMaterial>(null);
  const { night } = useRoom();
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (flame.current) flame.current.emissiveIntensity = 2.2 + Math.sin(t * 9) * 0.4;
    if (light.current) light.current.intensity = 0.05 + night.current * 0.9 + Math.sin(t * 9) * 0.03;
  });
  return (
    <group position={[1.95, 0, -0.2]}>
      <Cyl p={[0, 0.49, 0]} r={0.28} h={0.03} c="#ffffff" map={wood} rough={0.45} seg={40} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} p={[Math.cos(i * 2.094) * 0.17, 0.24, Math.sin(i * 2.094) * 0.17]} r={[0.014, 0.01]} h={0.48} rot={[Math.sin(i * 2.094) * 0.12, 0, -Math.cos(i * 2.094) * 0.12]} c="#ffffff" map={wood} rough={0.5} seg={10} />
      ))}
      {/* phone → book a call */}
      <Hot id="call" label="Book a call" labelPos={[0.0, 0.75, 0]}>
        <group position={[-0.02, 0.506, 0.04]} rotation={[0, 0.4, 0]}>
          <RBox p={[0, 0.004, 0]} s={[0.075, 0.008, 0.155]} c="#16161a" rough={0.25} metal={0.5} r={0.008} />
          <mesh position={[0, 0.0085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.068, 0.148]} />
            <meshBasicMaterial map={phoneTexture()} toneMapped={false} />
          </mesh>
        </group>
      </Hot>
      {/* paper + candle */}
      <RBox p={[0.13, 0.51, 0.09]} s={[0.1, 0.004, 0.14]} c="#f4f1e6" rough={0.9} r={0.001} rot={[0, -0.3, 0]} />
      <group position={[0.1, 0.505, -0.1]}>
        <Cyl p={[0, 0.03, 0]} r={0.04} h={0.06} c="#e8e2d2" rough={0.3} seg={22} opacity={0.9} />
        <Cyl p={[0, 0.045, 0]} r={0.034} h={0.03} c="#f4e9c8" rough={0.7} seg={22} />
        <mesh position={[0, 0.082, 0]} scale={[0.7, 1.5, 0.7]}>
          <sphereGeometry args={[0.008, 10, 10]} />
          <meshStandardMaterial ref={flame} color="#ffd27a" emissive="#ffb347" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        <pointLight ref={light} position={[0, 0.1, 0]} intensity={0.05} distance={1.2} color="#ffb347" />
      </group>
    </group>
  );
}

export function FloorLamp() {
  const { night } = useRoom();
  const light = useRef<THREE.PointLight>(null);
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = 0.7 + night.current * 6;
    if (shade.current) shade.current.emissiveIntensity = 0.5 + night.current * 2.6;
  });
  return (
    <group position={[2.5, 0, -1.05]}>
      <Cyl p={[0, 0.015, 0]} r={0.14} h={0.03} c="#1b1b1d" metal={0.7} rough={0.4} seg={32} />
      <Cyl p={[0, 0.8, 0]} r={0.011} h={1.6} c="#2a2a2d" metal={0.9} rough={0.35} seg={12} />
      <Cyl p={[0, 1.62, 0]} r={[0.17, 0.2]} h={0.3} c="#f3ead6" rough={0.9} seg={36} open side={THREE.DoubleSide} />
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.168, 0.198, 0.3, 36, 1, true]} />
        <meshStandardMaterial ref={shade} color="#f6eddb" emissive="#ffcf8a" emissiveIntensity={0.5} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 1.55, 0]} intensity={0.7} distance={5} color="#ffd9a8" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Fiddle-leaf fig in a corner                                         */
/* ------------------------------------------------------------------ */

export function BigPlant() {
  const ref = useRef<THREE.Group>(null);
  const leafGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.1, 0.03, 0.13, 0.2, 0.02, 0.3);
    s.bezierCurveTo(-0.01, 0.31, -0.03, 0.31, -0.04, 0.3);
    s.bezierCurveTo(-0.13, 0.2, -0.1, 0.03, 0, 0);
    const g = new THREE.ShapeGeometry(s, 8);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, -Math.pow(pos.getY(i), 2) * 1.2 + Math.abs(pos.getX(i)) * 0.5);
    g.computeVertexNormals();
    return g;
  }, []);
  const leaves = useMemo(() => {
    const out: { pos: Vec3; yaw: number; tilt: number; sc: number; col: string }[] = [];
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      out.push({
        pos: [Math.cos(i * 2.4) * 0.03, 0.55 + t * 1.0, Math.sin(i * 2.4) * 0.03],
        yaw: i * 2.4,
        tilt: 0.7 + rand(i) * 0.5 - t * 0.25,
        sc: 1.5 + rand(i + 9) * 0.8 - t * 0.35,
        col: ["#2f6b3f", "#3a7d4a", "#2a5f39", "#438a53"][i % 4],
      });
    }
    return out;
  }, []);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.7) * 0.012;
  });
  return (
    <group position={[2.45, 0, -1.95]}>
      <Cyl p={[0, 0.18, 0]} r={[0.2, 0.15]} h={0.36} c="#ece7da" rough={0.8} seg={32} />
      <Cyl p={[0, 0.355, 0]} r={0.18} h={0.012} c="#2b1d12" rough={1} seg={32} />
      <group ref={ref} position={[0, 0.36, 0]}>
        <Cyl p={[0, 0.5, 0]} r={[0.012, 0.022]} h={1.0} c="#6a5236" rough={0.9} seg={10} />
        {leaves.map((l, i) => (
          <mesh key={i} geometry={leafGeo} position={[l.pos[0], l.pos[1] - 0.36, l.pos[2]]} rotation={[-l.tilt, l.yaw, 0]} scale={l.sc} castShadow receiveShadow>
            <meshStandardMaterial color={l.col} roughness={0.55} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Easel whiteboard (click → drawing board)                            */
/* ------------------------------------------------------------------ */

function boardTexture() {
  return once("boardface", () =>
    canvasTex(512, 380, (g, w, h) => {
      g.fillStyle = "#fbfaf6";
      g.fillRect(0, 0, w, h);
      g.lineWidth = 4;
      g.lineCap = "round";
      g.strokeStyle = "#1f4fd6";
      g.font = "700 30px 'Comic Sans MS', cursive";
      g.fillStyle = "#1f4fd6";
      g.fillText("idea", 40, 80);
      g.strokeRect(150, 50, 110, 48);
      g.fillText("build", 165, 84);
      g.strokeStyle = "#d62b2b";
      g.fillStyle = "#d62b2b";
      g.beginPath();
      g.moveTo(100, 70);
      g.lineTo(145, 74);
      g.moveTo(265, 74);
      g.lineTo(315, 74);
      g.stroke();
      g.strokeRect(320, 50, 110, 48);
      g.fillText("ship", 345, 84);
      g.strokeStyle = "#1d9a4a";
      g.beginPath();
      g.arc(110, 240, 54, 0, Math.PI * 2);
      g.moveTo(190, 240);
      g.bezierCurveTo(250, 180, 320, 300, 420, 230);
      g.stroke();
      g.fillStyle = "#1b1b1b";
      g.font = "600 22px 'Comic Sans MS', cursive";
      g.fillText("RAG →  agents → ✓", 40, 340);
    })
  );
}

export function Easel() {
  const wood = woodTexture("oak", [30, 45, 40], [1, 1], 17);
  return (
    <Hot id="board" label="Whiteboard" labelPos={[-1.6, 2.0, 1.9]}>
      <group position={[-1.6, 0, 1.9]} rotation={[0, 0.8, 0]}>
        {[-0.38, 0.38].map((x) => (
          <Cyl key={x} p={[x, 0.78, -0.04]} r={0.016} h={1.56} rot={[0.06, 0, 0]} c="#ffffff" map={wood} rough={0.5} seg={10} />
        ))}
        <Cyl p={[0, 0.78, -0.27]} r={0.016} h={1.56} rot={[-0.2, 0, 0]} c="#ffffff" map={wood} rough={0.5} seg={10} />
        <RBox p={[0, 1.2, 0.0]} s={[0.98, 0.72, 0.028]} c="#cfd2d6" metal={0.7} rough={0.4} r={0.008} />
        <mesh position={[0, 1.2, 0.0155]}>
          <planeGeometry args={[0.93, 0.67]} />
          <meshStandardMaterial map={boardTexture()} roughness={0.25} envMapIntensity={1.2} />
        </mesh>
        <RBox p={[0, 0.82, 0.04]} s={[0.9, 0.025, 0.07]} c="#cfd2d6" metal={0.7} rough={0.4} r={0.006} />
        {["#1f4fd6", "#d62b2b", "#1d9a4a", "#111"].map((c, i) => (
          <Cyl key={c} p={[-0.25 + i * 0.1, 0.84, 0.04]} r={0.008} h={0.1} rot={[0, 0, Math.PI / 2]} c={c} rough={0.4} seg={8} />
        ))}
        <RBox p={[0.34, 0.835, 0.045]} s={[0.07, 0.025, 0.03]} c="#e8e8e8" rough={0.6} r={0.004} />
      </group>
    </Hot>
  );
}

/* ------------------------------------------------------------------ */
/* Small stuff                                                         */
/* ------------------------------------------------------------------ */

export function TrashBin() {
  return (
    <group position={[-2.5, 0, -1.9]}>
      <Cyl p={[0, 0.15, 0]} r={[0.13, 0.11]} h={0.3} c="#2a2c30" metal={0.7} rough={0.45} seg={26} open side={THREE.DoubleSide} />
      <Cyl p={[0, 0.005, 0]} r={0.11} h={0.01} c="#111" seg={20} />
      {[0, 1, 2].map((i) => (
        <Sphere key={i} p={[Math.cos(i * 2) * 0.05, 0.28 + (i % 2) * 0.02, Math.sin(i * 2) * 0.04]} r={0.05} c="#efece4" rough={0.95} seg={8} scale={[1, 0.9, 1]} />
      ))}
    </group>
  );
}

export function LeftWallArt() {
  return <Frame p={[-2.78, 1.6, -1.72]} s={[0.42, 0.58]} art={posterTexture("blueprint")} side="left" />;
}
