"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Frame } from "./Desk";
import { Box, Cyl, Hot, LIME, RBox, Sphere, rand, useRoom, type Vec3 } from "./kit";
import {
  arabicFrame,
  canvasTex,
  chineseScroll,
  doormatTexture,
  fabricTexture,
  globeTexture,
  helloPoster,
  japaneseFrame,
  once,
  pagesTexture,
  posterTexture,
  rugTexture,
  spineTexture,
  urduBanner,
  woodTexture,
} from "./textures";

/* ------------------------------------------------------------------ */
/* Rug + doormat                                                       */
/* ------------------------------------------------------------------ */

export function Rug() {
  const tex = rugTexture();
  return (
    <group position={[0.5, 0, -0.15]}>
      <RBox p={[0, 0.006, 0]} s={[2.6, 0.012, 1.8]} c="#d9d0bb" rough={1} r={0.004} shadow={false} />
      <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.58, 1.78]} />
        <meshStandardMaterial map={tex} roughness={1} />
      </mesh>
    </group>
  );
}

/** "خوش آمدید · Welcome · 欢迎" just inside the door. */
export function Doormat() {
  return (
    <group position={[-2.3, 0.0, 1.4]} rotation={[0, Math.PI / 2, 0]}>
      <RBox p={[0, 0.008, 0]} s={[0.88, 0.016, 0.55]} c="#5a4636" rough={1} r={0.006} shadow={false} />
      <mesh position={[0, 0.0165, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.84, 0.51]} />
        <meshStandardMaterial map={doormatTexture()} roughness={1} />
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
    if (ref.current) ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.5) * 0.06 + 0.1;
  });
  return (
    <group ref={ref} position={[-1.0, 0, -1.3]}>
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
      <RBox p={[0, 0.46, 0]} s={[0.5, 0.05, 0.5]} c="#17181b" rough={0.6} r={0.02} />
      <RBox p={[0, 0.505, -0.005]} s={[0.48, 0.055, 0.48]} c="#ffffff" map={fab} rough={0.95} r={0.025} />
      <Box p={[0, 0.482, 0.245]} s={[0.46, 0.004, 0.004]} c={LIME} shadow={false} />
      <group position={[0, 0.75, 0.24]} rotation={[0.12, 0, 0]}>
        <RBox p={[0, 0, 0]} s={[0.46, 0.5, 0.04]} c="#ffffff" map={fab} rough={0.95} r={0.02} />
        <RBox p={[0, 0.34, 0.01]} s={[0.28, 0.14, 0.05]} c="#ffffff" map={fab} rough={0.95} r={0.025} />
        <RBox p={[0, 0.34, -0.012]} s={[0.1, 0.03, 0.01]} c={LIME} rough={0.5} r={0.004} />
        <RBox p={[0, -0.05, -0.028]} s={[0.4, 0.2, 0.02]} c="#1b1c1f" rough={0.6} r={0.01} />
      </group>
      <RBox p={[0, 0.5, 0.2]} s={[0.05, 0.28, 0.04]} c="#17181b" rough={0.5} r={0.01} rot={[0.12, 0, 0]} />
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
      <group position={[x, SHELF_Y[0] + 0.0125, zEnd - 0.1]}>
        <Cyl p={[0, 0.09, 0]} r={[0.09, 0.07]} h={0.18} c="#a37b4f" rough={0.9} seg={22} />
        <Cyl p={[0, 0.185, 0]} r={0.065} h={0.01} c="#3a2a1a" rough={0.9} seg={22} />
      </group>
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
      <group position={[x + 0.02, SHELF_Y[2] + 0.0125, zEnd - 0.1]} rotation={[0, 0.25, 0]}>
        <RBox p={[0, 0.085, 0]} s={[0.012, 0.17, 0.13]} c="#1b1b1b" rough={0.4} r={0.003} rot={[-0.1, 0, 0]} />
        <mesh position={[0.0065, 0.085, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.11, 0.15]} />
          <meshStandardMaterial map={photo} roughness={0.4} />
        </mesh>
      </group>
      <group position={[x, SHELF_Y[3] + 0.0125, zEnd - 0.1]}>
        <RBox p={[0, 0.015, 0]} s={[0.1, 0.03, 0.1]} c="#2a2a2a" rough={0.5} r={0.004} />
        <Cyl p={[0, 0.07, 0]} r={0.012} h={0.08} c="#d4af37" metal={1} rough={0.25} seg={14} />
        <Cyl p={[0, 0.15, 0]} r={[0.055, 0.025]} h={0.1} c="#d4af37" metal={1} rough={0.22} seg={22} open />
        <Sphere p={[0.06, 0.15, 0]} r={0.018} c="#d4af37" metal={1} rough={0.25} scale={[1, 1.4, 0.4]} seg={12} />
      </group>
      <group position={[x, SHELF_Y[4] + 0.0125, zEnd - 0.12]}>
        <Cyl p={[0, 0.05, 0]} r={[0.07, 0.05]} h={0.1} c="#e8e2d2" rough={0.85} seg={22} />
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.1) * 0.045, 0.14 + (i % 3) * 0.035, Math.sin(i * 2.1) * 0.045]} rotation={[Math.sin(i * 2.1) * 0.9, i, -Math.cos(i * 2.1) * 0.9]} scale={[1, 1.8, 0.45]} castShadow>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color={i % 2 ? "#3f8f62" : "#56a878"} roughness={0.7} />
          </mesh>
        ))}
      </group>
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
/* Sofa (the visitor sits on it), coffee table, side table             */
/* ------------------------------------------------------------------ */

function pillowTexture(kind: "stripes" | "geo") {
  return once(`pillow:${kind}`, () =>
    canvasTex(128, 128, (g, w, h) => {
      if (kind === "stripes") {
        g.fillStyle = "#f1ead9";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#1f2a44";
        for (let x = 8; x < w; x += 32) g.fillRect(x, 0, 14, h);
      } else {
        g.fillStyle = "#d98b2b";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#f4e3c1";
        for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) {
          g.beginPath();
          g.arc(x + 16, y + 16, 8, 0, Math.PI * 2);
          g.fill();
        }
      }
    })
  );
}

export function Sofa() {
  const fab = fabricTexture("sofa", "#8c9199", [4, 3]);
  const wood = woodTexture("oak", [30, 45, 40], [1, 1], 17);
  const f = { c: "#ffffff", map: fab, rough: 0.97 };
  return (
    <Hot id="sofa" label="Sit on the sofa" labelPos={[1.45, 1.25, -1.8]}>
      {/* under the window, facing the room (and the camera); squeezed to 1.5 m wide */}
      <group position={[1.45, 0, -1.8]} scale={[0.79, 1, 1]}>
        {/* legs */}
        {[[-0.84, -0.34], [0.84, -0.34], [-0.84, 0.34], [0.84, 0.34]].map(([x, z], i) => (
          <Cyl key={i} p={[x, 0.07, z]} r={[0.03, 0.02]} h={0.14} rot={[z * 0.15, 0, -x * 0.08]} c="#ffffff" map={wood} rough={0.5} seg={12} />
        ))}
        {/* plinth + back frame + arms */}
        <RBox p={[0, 0.2, 0]} s={[1.9, 0.14, 0.86]} r={0.03} {...f} />
        <RBox p={[0, 0.52, -0.37]} s={[1.9, 0.6, 0.16]} r={0.06} {...f} />
        {[-0.97, 0.97].map((x) => (
          <RBox key={x} p={[x, 0.39, 0]} s={[0.17, 0.4, 0.86]} r={0.07} {...f} />
        ))}
        {/* seat + back cushions (two each) */}
        {[-0.4, 0.4].map((x) => (
          <group key={x}>
            <RBox p={[x, 0.33, 0.07]} s={[0.78, 0.16, 0.68]} r={0.06} {...f} />
            <RBox p={[x, 0.64, -0.2]} s={[0.76, 0.42, 0.2]} r={0.08} rot={[-0.16, 0, 0]} {...f} />
            <Box p={[x, 0.41, 0.405]} s={[0.7, 0.004, 0.004]} c="#6d727a" shadow={false} />
          </group>
        ))}
        {/* throw pillows */}
        <RBox p={[-0.72, 0.62, 0.0]} s={[0.36, 0.36, 0.11]} r={0.05} rot={[-0.22, 0.3, 0.16]} c="#ffffff" map={pillowTexture("stripes")} rough={0.95} />
        <RBox p={[0.72, 0.6, 0.02]} s={[0.34, 0.34, 0.11]} r={0.05} rot={[-0.2, -0.35, -0.14]} c={LIME} rough={0.95} />
        <RBox p={[0.52, 0.55, 0.12]} s={[0.3, 0.3, 0.1]} r={0.05} rot={[-0.15, -0.2, 0.5]} c="#ffffff" map={pillowTexture("geo")} rough={0.95} />
        {/* blanket draped over the left arm */}
        <RBox p={[-0.96, 0.62, 0.12]} s={[0.2, 0.025, 0.7]} r={0.01} rot={[0, 0, 0.12]} c="#d9d0bb" rough={1} />
        <RBox p={[-1.06, 0.4, 0.12]} s={[0.025, 0.4, 0.66]} r={0.01} c="#d9d0bb" rough={1} />
      </group>
    </Hot>
  );
}

export function CoffeeTable() {
  const wood = woodTexture("oak", [30, 45, 40], [1, 1], 17);
  return (
    <group position={[1.45, 0, -0.8]}>
      <RBox p={[0, 0.4, 0]} s={[0.8, 0.035, 0.5]} c="#ffffff" map={wood} rough={0.45} r={0.012} />
      <RBox p={[0, 0.16, 0]} s={[0.7, 0.02, 0.4]} c="#ffffff" map={wood} rough={0.5} r={0.008} />
      {[[-0.34, -0.2], [0.34, -0.2], [-0.34, 0.2], [0.34, 0.2]].map(([x, z], i) => (
        <Cyl key={i} p={[x, 0.2, z]} r={[0.02, 0.014]} h={0.4} c="#1b1b1d" metal={0.7} rough={0.4} seg={10} />
      ))}
      {/* book stack, mug, succulent, remote, coaster */}
      <Box p={[-0.2, 0.43, -0.05]} s={[0.22, 0.03, 0.16]} c="#2f5442" rough={0.7} />
      <Box p={[-0.19, 0.46, -0.05]} s={[0.2, 0.03, 0.15]} c="#b8892e" rough={0.7} />
      <Box p={[-0.2, 0.49, -0.045]} s={[0.18, 0.025, 0.14]} c="#7a2f2f" rough={0.7} />
      <Cyl p={[0.12, 0.435, 0.1]} r={0.1} h={0.002} c="#2a2a2a" seg={24} />
      <Cyl p={[0.12, 0.47, 0.1]} r={0.036} h={0.07} c="#f2efe6" rough={0.28} seg={24} />
      <group position={[0.25, 0.418, -0.1]}>
        <Cyl p={[0, 0.03, 0]} r={[0.04, 0.032]} h={0.06} c="#e8e2d2" rough={0.85} seg={18} />
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.4) * 0.02, 0.07 + (i % 3) * 0.008, Math.sin(i * 2.4) * 0.02]} rotation={[Math.sin(i * 2.4) * 0.8, 0, -Math.cos(i * 2.4) * 0.8]} scale={[1, 1.8, 0.7]} castShadow>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshStandardMaterial color={i % 2 ? "#6fa58a" : "#8cbf9f"} roughness={0.7} />
          </mesh>
        ))}
      </group>
      <RBox p={[-0.02, 0.425, 0.15]} s={[0.04, 0.012, 0.15]} c="#16161a" rough={0.4} r={0.004} rot={[0, 0.3, 0]} />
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
    <group position={[2.2, 0, -0.4]}>
      <Cyl p={[0, 0.49, 0]} r={0.28} h={0.03} c="#ffffff" map={wood} rough={0.45} seg={40} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} p={[Math.cos(i * 2.094) * 0.17, 0.24, Math.sin(i * 2.094) * 0.17]} r={[0.014, 0.01]} h={0.48} rot={[Math.sin(i * 2.094) * 0.12, 0, -Math.cos(i * 2.094) * 0.12]} c="#ffffff" map={wood} rough={0.5} seg={10} />
      ))}
      <Hot id="call" label="Book a call" labelPos={[0.0, 0.75, 0]}>
        <group position={[-0.02, 0.506, 0.04]} rotation={[0, 0.4, 0]}>
          <RBox p={[0, 0.004, 0]} s={[0.075, 0.008, 0.155]} c="#16161a" rough={0.25} metal={0.5} r={0.008} />
          <mesh position={[0, 0.0085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.068, 0.148]} />
            <meshBasicMaterial map={phoneTexture()} toneMapped={false} />
          </mesh>
        </group>
      </Hot>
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

/** Floor lamp: click to switch it on/off. */
export function FloorLamp() {
  const { lamps } = useRoom();
  const light = useRef<THREE.PointLight>(null);
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  const lv = useRef(0);
  useFrame((_, dt) => {
    lv.current += ((lamps.current.floor ? 1 : 0) - lv.current) * Math.min(1, dt * 7);
    if (light.current) light.current.intensity = 0.1 + lv.current * 6.5;
    if (shade.current) shade.current.emissiveIntensity = 0.1 + lv.current * 2.8;
  });
  return (
    <Hot id="lampFloor" label="Floor lamp" labelPos={[2.55, 2.0, -1.15]}>
      <group position={[2.55, 0, -1.15]}>
        <Cyl p={[0, 0.015, 0]} r={0.14} h={0.03} c="#1b1b1d" metal={0.7} rough={0.4} seg={32} />
        <Cyl p={[0, 0.8, 0]} r={0.011} h={1.6} c="#2a2a2d" metal={0.9} rough={0.35} seg={12} />
        <Cyl p={[0, 1.62, 0]} r={[0.17, 0.2]} h={0.3} c="#f3ead6" rough={0.9} seg={36} open side={THREE.DoubleSide} />
        <mesh position={[0, 1.62, 0]}>
          <cylinderGeometry args={[0.168, 0.198, 0.3, 36, 1, true]} />
          <meshStandardMaterial ref={shade} color="#f6eddb" emissive="#ffcf8a" emissiveIntensity={0.1} side={THREE.BackSide} toneMapped={false} />
        </mesh>
        <pointLight ref={light} position={[0, 1.55, 0]} intensity={0.1} distance={5} color="#ffd9a8" />
      </group>
    </Hot>
  );
}

/* ------------------------------------------------------------------ */
/* Fiddle-leaf fig                                                     */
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
/* Small stuff + multilingual wall art                                 */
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

/**
 * Decoration in many scripts: "Hello" in 12 languages, an Urdu proverb, Arabic calligraphy,
 * a Japanese proverb and a Chinese scroll (plus the doormat and the sticky notes elsewhere).
 */
export function LanguageArt() {
  return (
    <group>
      {/* left wall */}
      <Frame p={[-2.78, 1.6, -1.72]} s={[0.44, 0.62]} art={helloPoster()} side="left" />
      <Frame p={[-2.78, 2.36, -0.6]} s={[0.98, 0.36]} art={urduBanner()} side="left" gold />
      <Frame p={[-2.78, 1.4, 0.52]} s={[0.3, 0.44]} art={japaneseFrame()} side="left" />
      {/* back wall, left of the desk */}
      <Frame p={[-2.35, 1.5, -2.385]} s={[0.4, 0.52]} art={arabicFrame()} gold />
      <Frame p={[-2.35, 2.18, -2.385]} s={[0.26, 0.44]} art={chineseScroll()} />
    </group>
  );
}
