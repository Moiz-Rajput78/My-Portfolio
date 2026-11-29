"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { getGlowTexture, useDispose } from "./parts";

function StarPoints({ color }: { color: string }) {
  const ref = useRef<THREE.Points>(null);
  const geom = useMemo(() => {
    const n = 1800;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // uniform point inside a sphere of radius 1.2
      const r = 1.2 * Math.cbrt(Math.random());
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      arr[i * 3 + 2] = r * Math.cos(ph);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  useDispose(geom);

  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.x -= dt / 10;
    ref.current.rotation.y -= dt / 15;
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <points ref={ref} geometry={geom}>
        <pointsMaterial map={getGlowTexture()} color={color} size={0.006} sizeAttenuation transparent depthWrite={false} />
      </points>
    </group>
  );
}

/** Slowly rotating star field (background of the contact section). */
export default function StarsCanvas({ running, color }: { running: boolean; color: string }) {
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      camera={{ position: [0, 0, 1] }}
      dpr={[1, 1.5]}
      gl={{ alpha: true }}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <StarPoints color={color} />
    </Canvas>
  );
}
