"use client";

import { Decal } from "@react-three/drei";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useDispose } from "./parts";
import type { TechIcon } from "../techIcons";

export type BallSlot = { icon: TechIcon; x: number; y: number };

/** Draws a Simple Icons SVG path onto a canvas texture used as the ball's decal. */
function makeLogoTexture(icon: TechIcon) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const s = 6.2; // 24-unit icon → ~150px
  ctx.translate(size / 2 - 12 * s, size / 2 - 12 * s);
  ctx.scale(s, s);
  const p = new Path2D(icon.path);
  const light = parseInt(icon.hex.slice(1, 3), 16) > 200 && parseInt(icon.hex.slice(3, 5), 16) > 180;
  if (light) {
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.stroke(p);
  }
  ctx.fillStyle = icon.hex;
  ctx.fill(p);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function Ball({ slot, radius, index }: { slot: BallSlot; radius: number; index: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const spin = useRef({ vx: 0, vy: 0, dragging: false, lastX: 0, lastY: 0, hover: false });
  const tex = useMemo(() => makeLogoTexture(slot.icon), [slot.icon]);
  useDispose(tex);

  useEffect(() => {
    const st = spin.current;
    const move = (e: PointerEvent) => {
      if (!st.dragging) return;
      st.vy = (e.clientX - st.lastX) * 0.012;
      st.vx = (e.clientY - st.lastY) * 0.012;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      if (mesh.current) {
        mesh.current.rotation.y += st.vy;
        mesh.current.rotation.x += st.vx;
      }
    };
    const up = () => {
      st.dragging = false;
      document.body.style.cursor = st.hover ? "grab" : "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  useFrame((s, dt) => {
    const m = mesh.current;
    if (!m) return;
    const t = s.clock.elapsedTime * 1.75 + index * 0.7;
    const st = spin.current;
    // float (like drei <Float>), in pixels because the camera is orthographic 1 unit = 1px
    m.position.set(slot.x, slot.y + Math.sin(t / 2) * radius * 0.09, 0);
    if (!st.dragging) {
      st.vx *= 0.94;
      st.vy *= 0.94;
      const target = st.hover ? 0.05 : 0;
      m.rotation.y += st.vy + target;
      m.rotation.x += st.vx;
      // drift back to facing the viewer and add a gentle wobble
      m.rotation.x = THREE.MathUtils.damp(m.rotation.x, Math.sin(t / 3) * 0.25, 1.2, dt);
      if (!st.hover && Math.abs(st.vy) < 0.002) {
        const wrapped = Math.atan2(Math.sin(m.rotation.y), Math.cos(m.rotation.y));
        m.rotation.y = THREE.MathUtils.damp(wrapped, Math.cos(t / 4) * 0.35, 1.2, dt);
      }
    }
    const sc = THREE.MathUtils.damp(m.scale.x, radius * (st.hover ? 1.12 : 1), 8, dt);
    m.scale.setScalar(sc);
  });

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse") {
      // touch: a tap gives it a spin without blocking page scroll
      spin.current.vy = 0.35;
      return;
    }
    e.stopPropagation();
    spin.current.dragging = true;
    spin.current.lastX = e.clientX;
    spin.current.lastY = e.clientY;
    document.body.style.cursor = "grabbing";
  };

  return (
    <mesh
      ref={mesh}
      position={[slot.x, slot.y, 0]}
      scale={radius}
      onPointerOver={() => {
        spin.current.hover = true;
        if (!spin.current.dragging) document.body.style.cursor = "grab";
      }}
      onPointerOut={() => {
        spin.current.hover = false;
        if (!spin.current.dragging) document.body.style.cursor = "";
      }}
      onPointerDown={onDown}
    >
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#fff8eb" polygonOffset polygonOffsetFactor={-5} flatShading />
      <Decal position={[0, 0, 1]} rotation={[2 * Math.PI, 0, 6.25]} scale={1} map={tex} />
    </mesh>
  );
}

export default function TechBalls({
  slots,
  radius,
  running,
  onReady,
}: {
  slots: BallSlot[];
  radius: number;
  running: boolean;
  onReady: () => void;
}) {
  useEffect(() => () => {
    document.body.style.cursor = "";
  }, []);

  return (
    <Canvas
      orthographic
      frameloop={running ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 500], zoom: 1, near: 1, far: 2000 }}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        requestAnimationFrame(onReady);
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[0, 0, 400]} intensity={1.6} />
      <directionalLight position={[-300, 300, 200]} intensity={0.8} color="#a5b4fc" />
      {slots.map((s, i) => (
        <Ball key={s.icon.id} slot={s} radius={radius} index={i} />
      ))}
    </Canvas>
  );
}
