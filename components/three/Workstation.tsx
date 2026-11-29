"use client";

import { Billboard, Html, OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AICluster, C, DARK, LIGHT, SupportCluster, getGlowTexture, makeLabelTexture, useDispose, type Palette } from "./parts";

export const WORKSTATION_MODEL = "/models/workstation.glb";

/* Gaming desktop model: "Gaming Desktop PC" by Yolala1232 (CC-BY-4.0), screen replaced with an AI dashboard. */
function Computer({ compact, onLoaded }: { compact: boolean; onLoaded: () => void }) {
  const { scene } = useGLTF(WORKSTATION_MODEL);

  useEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    onLoaded();
  }, [scene, onLoaded]);

  return (
    <primitive
      object={scene}
      scale={compact ? 0.68 : 0.75}
      position={compact ? [0, -3.4, -2.2] : [0, -3.65, -1.5]}
      rotation={[-0.01, -0.2, -0.1]}
    />
  );
}

/** Floating holographic label. */
function HoloLabel({ text, color, pal, position }: { text: string; color: string; pal: Palette; position: [number, number, number] }) {
  const tex = useMemo(() => makeLabelTexture(text, color, pal.text), [text, color, pal.text]);
  useDispose(tex);
  return (
    <sprite position={position} scale={[1.7, 0.3, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

/** A hologram floating near the desk; always faces the camera. */
function Hologram({
  position,
  scale,
  phase,
  children,
}: {
  position: [number, number, number];
  scale: number;
  phase: number;
  children: React.ReactNode;
}) {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (g.current) g.current.position.y = position[1] + Math.sin(s.clock.elapsedTime * 0.9 + phase) * 0.12;
  });
  return (
    <group ref={g} position={position} scale={scale}>
      <Billboard>{children}</Billboard>
    </group>
  );
}

/** Data particles streaming from each hologram into the monitor. */
function DataStreams({ from, to, pal }: { from: THREE.Vector3[]; to: THREE.Vector3; pal: Palette }) {
  const perCurve = 6;
  const { curves, lines, geom } = useMemo(() => {
    const curves = from.map((a) => {
      const mid = a.clone().lerp(to, 0.5).add(new THREE.Vector3(0, 0.9, 0));
      return new THREE.QuadraticBezierCurve3(a, mid, to);
    });
    const lines = curves.map((c) => new THREE.BufferGeometry().setFromPoints(c.getPoints(40)));
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(curves.length * perCurve * 3), 3));
    const colors = new Float32Array(curves.length * perCurve * 3);
    const col = new THREE.Color();
    curves.forEach((_, i) => {
      col.set(i === 0 ? C.ai : C.support);
      for (let j = 0; j < perCurve; j++) col.toArray(colors, (i * perCurve + j) * 3);
    });
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { curves, lines, geom };
  }, [from, to]);
  useDispose(geom, ...lines);

  const lineObjs = useMemo(
    () =>
      lines.map(
        (l, i) =>
          new THREE.Line(
            l,
            new THREE.LineDashedMaterial({ color: i === 0 ? C.ai : C.support, transparent: true, opacity: 0.45, dashSize: 0.12, gapSize: 0.1 })
          )
      ),
    [lines]
  );
  useEffect(() => {
    lineObjs.forEach((l) => l.computeLineDistances());
    return () => lineObjs.forEach((l) => (l.material as THREE.Material).dispose());
  }, [lineObjs]);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((s) => {
    const attr = geom.getAttribute("position") as THREE.BufferAttribute;
    curves.forEach((c, i) => {
      for (let j = 0; j < perCurve; j++) {
        c.getPointAt((s.clock.elapsedTime * 0.35 + j / perCurve + i * 0.5) % 1, tmp);
        attr.setXYZ(i * perCurve + j, tmp.x, tmp.y, tmp.z);
      }
    });
    attr.needsUpdate = true;
  });

  return (
    <group>
      {lineObjs.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      <points geometry={geom}>
        <pointsMaterial map={getGlowTexture()} vertexColors size={0.22} transparent depthWrite={false} blending={pal.blend} />
      </points>
    </group>
  );
}

function LoadingProgress() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 whitespace-nowrap">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-cyan/20 border-t-cyan" />
        <span className="font-mono text-[12px] font-semibold text-fg">{progress.toFixed(0)}%</span>
      </div>
    </Html>
  );
}

const AI_POS: [number, number, number] = [-0.6, 2.5, -2.6];
const SUPPORT_POS: [number, number, number] = [0.6, 1.0, -5.6];
/** Initial horizontal camera angle (camera at [20, 3, 5]); drag is limited around it so the desk keeps facing the viewer. */
const AZIMUTH = Math.atan2(20, 5);
const MONITOR = new THREE.Vector3(-0.4, -0.05, -0.6);

export type WorkstationProps = {
  compact: boolean;
  isLight: boolean;
  running: boolean;
  onReady: () => void;
  onLost: () => void;
};

export default function WorkstationCanvas({ compact, isLight, running, onReady, onLost }: WorkstationProps) {
  const pal = isLight ? LIGHT : DARK;
  const streamFrom = useMemo(() => [new THREE.Vector3(...AI_POS), new THREE.Vector3(...SUPPORT_POS)], []);

  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [20, 3, 5], fov: 25 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onLost();
        });
      }}
      aria-label="Interactive 3D workstation — drag to rotate"
      role="img"
    >
      <hemisphereLight intensity={isLight ? 1.1 : 0.55} groundColor="#05060f" />
      <spotLight position={[-20, 50, 10]} angle={0.12} penumbra={1} intensity={isLight ? 9000 : 6000} castShadow shadow-mapSize={1024} />
      <pointLight position={[2, 2, 2]} intensity={18} color={C.ai} />
      <pointLight position={[0, 3, -5]} intensity={14} color={C.support} />
      <Suspense fallback={<LoadingProgress />}>
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableDamping
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 2}
          minAzimuthAngle={AZIMUTH - 0.45}
          maxAzimuthAngle={AZIMUTH + 0.4}
        />
        <Computer compact={compact} onLoaded={onReady} />
        <group key={isLight ? "l" : "d"}>
          <Hologram position={AI_POS} scale={0.72} phase={0}>
            <AICluster pal={pal} />
            <HoloLabel text="AI AUTOMATION" color={C.ai} pal={pal} position={[0, -1.05, 0]} />
          </Hologram>
          <Hologram position={SUPPORT_POS} scale={0.72} phase={2}>
            <SupportCluster pal={pal} />
            <HoloLabel text="CUSTOMER SUPPORT" color={C.support} pal={pal} position={[0, -0.8, 0]} />
          </Hologram>
          <DataStreams from={streamFrom} to={MONITOR} pal={pal} />
        </group>
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(WORKSTATION_MODEL);
