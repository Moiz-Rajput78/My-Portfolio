"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { C, fibonacciSphere, getGlowTexture, useDispose } from "./parts";

const R = 1.45;

/** Deterministic pseudo-random so the globe looks the same every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function Globe() {
  const pulsesRef = useRef<THREE.Points>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);

  const { dots, arcs, arcLines, pulseGeom } = useMemo(() => {
    const pts = fibonacciSphere(1100, R);
    const dots = new THREE.BufferGeometry().setFromPoints(pts);
    const rand = rng(7);
    const arcs: THREE.QuadraticBezierCurve3[] = [];
    for (let i = 0; i < 18; i++) {
      const a = pts[Math.floor(rand() * pts.length)];
      const b = pts[Math.floor(rand() * pts.length)];
      if (a.distanceTo(b) < 1.2) continue;
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.setLength(R + a.distanceTo(b) * 0.45);
      arcs.push(new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone()));
    }
    const arcLines = arcs.map((c) => new THREE.BufferGeometry().setFromPoints(c.getPoints(48)));
    const pulseGeom = new THREE.BufferGeometry();
    pulseGeom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(arcs.length * 3), 3));
    return { dots, arcs, arcLines, pulseGeom };
  }, []);
  useDispose(dots, pulseGeom, ...arcLines);

  const lineObjs = useMemo(
    () =>
      arcLines.map(
        (g, i) => new THREE.Line(g, new THREE.LineBasicMaterial({ color: i % 2 ? C.support : C.ai, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }))
      ),
    [arcLines]
  );

  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const attr = pulseGeom.getAttribute("position") as THREE.BufferAttribute;
    arcs.forEach((c, i) => {
      c.getPointAt((t * 0.3 + i * 0.37) % 1, tmp);
      attr.setXYZ(i, tmp.x, tmp.y, tmp.z);
    });
    attr.needsUpdate = true;
    if (ringA.current) ringA.current.rotation.z += dt * 0.4;
    if (ringB.current) ringB.current.rotation.z -= dt * 0.3;
  });

  return (
    <group>
      {/* soft core + occluder so the back side reads as depth */}
      <mesh>
        <sphereGeometry args={[R * 0.985, 48, 48]} />
        <meshBasicMaterial color="#0a0f2e" transparent opacity={0.6} />
      </mesh>
      <sprite scale={[R * 2.8, R * 2.8, 1]}>
        <spriteMaterial map={getGlowTexture()} color={C.web} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <points geometry={dots}>
        <pointsMaterial map={getGlowTexture()} color="#7dd3fc" size={0.085} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <mesh>
        <icosahedronGeometry args={[R * 1.002, 3]} />
        <meshBasicMaterial color={C.web} wireframe transparent opacity={0.08} />
      </mesh>
      {lineObjs.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      <points ref={pulsesRef} geometry={pulseGeom}>
        <pointsMaterial map={getGlowTexture()} color="#ffffff" size={0.22} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>

      {/* orbit rings with "agent" satellites */}
      <group rotation={[Math.PI / 2.2, 0.5, 0.35]}>
        <group ref={ringA}>
          <mesh>
            <torusGeometry args={[R * 1.45, 0.008, 8, 160]} />
            <meshBasicMaterial color={C.ai} transparent opacity={0.6} />
          </mesh>
          <mesh position={[R * 1.45, 0, 0]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshBasicMaterial color={C.ai} />
          </mesh>
        </group>
      </group>
      <group rotation={[-Math.PI / 3, -0.5, 0]}>
        <group ref={ringB}>
          <mesh>
            <torusGeometry args={[R * 1.7, 0.006, 8, 160]} />
            <meshBasicMaterial color={C.support} transparent opacity={0.5} />
          </mesh>
          <mesh position={[0, R * 1.7, 0]}>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshBasicMaterial color={C.support} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function AIGlobeCanvas({ running }: { running: boolean }) {
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 45, near: 0.1, far: 200, position: [-4, 3, 6] }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: "pan-y" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-label="Rotating AI network globe — drag to rotate"
      role="img"
    >
      <OrbitControls autoRotate autoRotateSpeed={1.2} enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 2} />
      <Globe />
    </Canvas>
  );
}
