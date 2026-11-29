"use client";

import { Billboard, Html, OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { AICluster, C, DARK, LIGHT, SupportCluster, getGlowTexture, makeLabelTexture, useDispose, type Palette } from "./parts";
import { MoizOS } from "./MoizOS";

export const WORKSTATION_MODEL = "/models/workstation.glb";

/* ------------------------------------------------------------------ */
/* Working PC: live OS screen, spinning RGB fans, keyboard RGB wave,   */
/* power button and click-to-use monitor.                              */
/* Model: "Gaming Desktop PC" by Yolala1232 (CC-BY-4.0).               */
/* ------------------------------------------------------------------ */

const SCREEN_MAT = "Material.074_30";
/** Fan faces: case fans, CPU cooler, two GPU fans. */
const FAN_MATS = ["Material.074_0", "Material.074_17", "Material.074_19", "Material.074_20"];
/** Keyboard key zones that get an RGB wave. */
const KEY_MATS = ["Material.074_32", "Material.074_33", "Material.074_34", "Material.074_35", "Material.074_36", "Material.074_37", "Material.074_38", "Material.074_39", "Tasten_2"];

export type ScreenTarget = { center: THREE.Vector3; normal: THREE.Vector3; width: number; height: number };
type Part = "screen" | "monitor" | "tower" | null;

type ComputerProps = {
  compact: boolean;
  os: MoizOS;
  power: boolean;
  zoomed: boolean;
  onLoaded: () => void;
  onUseScreen: (t: ScreenTarget) => void;
  onExit: () => void;
  onPowerToggle: () => void;
};

function Computer({ compact, os, power, zoomed, onLoaded, onUseScreen, onExit, onPowerToggle }: ComputerProps) {
  const { scene } = useGLTF(WORKSTATION_MODEL);
  const fanSpeed = useRef(1);
  const glow = useRef(1);

  const rig = useMemo(() => {
    let screen: THREE.Mesh | null = null;
    const fanTex = new Set<THREE.Texture>();
    const keys: { mat: THREE.MeshStandardMaterial; phase: number }[] = [];
    const glowMats = new Map<THREE.MeshStandardMaterial, number>();
    const seen = new Set<THREE.Material>();
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (!mat || Array.isArray(mat)) return;
      if (mat.name === SCREEN_MAT) {
        screen = m;
        return;
      }
      if (FAN_MATS.includes(mat.name)) {
        [mat.map, mat.emissiveMap].forEach((t) => {
          if (t) {
            t.center.set(0.5, 0.5);
            fanTex.add(t);
          }
        });
      }
      if (seen.has(mat)) return;
      seen.add(mat);
      if (KEY_MATS.includes(mat.name)) {
        box.setFromObject(m);
        const c = box.getCenter(new THREE.Vector3());
        scene.worldToLocal(c);
        mat.map = null;
        mat.emissiveMap = null;
        mat.color.set("#0b0b12");
        mat.needsUpdate = true;
        keys.push({ mat, phase: (c.z - 2) * 0.09 });
      } else if (mat.emissiveMap || mat.emissive.getHex() !== 0) {
        glowMats.set(mat, mat.emissiveIntensity || 1);
      }
    });
    return { screen: screen as THREE.Mesh | null, fanTex: [...fanTex], keys, glowMats };
  }, [scene]);

  // Put the live OS on the monitor.
  useEffect(() => {
    const s = rig.screen;
    if (!s) return;
    const original = s.material;
    const mat = new THREE.MeshBasicMaterial({ map: os.texture, toneMapped: false });
    s.material = mat;
    onLoaded();
    return () => {
      s.material = original;
      mat.dispose();
    };
  }, [rig.screen, os, onLoaded]);

  const tmpCol = useMemo(() => new THREE.Color(), []);
  useFrame((s, dt) => {
    os.update(performance.now() / 1000);
    fanSpeed.current = THREE.MathUtils.damp(fanSpeed.current, power ? 1 : 0, power ? 1.2 : 0.8, dt);
    glow.current = THREE.MathUtils.damp(glow.current, power ? 1 : 0, 4, dt);
    rig.fanTex.forEach((t) => (t.rotation -= dt * 9 * fanSpeed.current));
    const t = s.clock.elapsedTime;
    rig.keys.forEach(({ mat, phase }) => {
      tmpCol.setHSL((((t * 0.18 + phase) % 1) + 1) % 1, 1, 0.5);
      mat.emissive.copy(tmpCol);
      mat.emissiveIntensity = 1.6 * glow.current;
    });
    let i = 0;
    rig.glowMats.forEach((base, mat) => {
      mat.emissiveIntensity = base * glow.current * (0.85 + 0.25 * Math.sin(t * 2 + i++));
    });
  });

  const classify = (e: ThreeEvent<PointerEvent | MouseEvent>): Part => {
    if (rig.screen && e.object === rig.screen) return "screen";
    const p = scene.worldToLocal(e.point.clone());
    if (p.x > -1.95 && p.x < -1.05 && p.z > -0.35 && p.y > 0.9) return "monitor";
    if (p.z < -0.3 && p.y > 0.25 && p.x < 1.6) return "tower";
    return null;
  };

  const screenTarget = (): ScreenTarget | null => {
    const s = rig.screen;
    if (!s) return null;
    const box = new THREE.Box3().setFromObject(s);
    const center = box.getCenter(new THREE.Vector3());
    const q = new THREE.Quaternion();
    scene.getWorldQuaternion(q);
    const normal = new THREE.Vector3(1, 0, 0).applyQuaternion(q).normalize();
    const sc = scene.scale.x;
    return { center, normal, width: 6.32 * sc, height: 3.47 * sc };
  };

  const toCanvas = (uv?: THREE.Vector2) => (uv ? { x: uv.x * 1600, y: (1 - uv.y) * 900 } : null);

  return (
    <primitive
      object={scene}
      scale={compact ? 0.68 : 0.75}
      position={compact ? [0, -3.4, -2.2] : [0, -3.65, -1.5]}
      rotation={[-0.01, -0.2, -0.1]}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        const part = classify(e);
        let clickable = part !== null;
        if (zoomed) {
          const c = part === "screen" ? toCanvas(e.uv) : null;
          clickable = c ? os.pointer(c.x, c.y, "move") : false;
        }
        document.body.style.cursor = clickable ? "pointer" : "";
      }}
      onPointerOut={() => {
        os.pointerLeave();
        document.body.style.cursor = "";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (e.delta > 6) return; // it was a drag (rotate), not a click
        e.stopPropagation();
        const part = classify(e);
        if (zoomed) {
          const c = part === "screen" ? toCanvas(e.uv) : null;
          if (c) os.pointer(c.x, c.y, "click");
          else if (part === "tower") onPowerToggle();
          else onExit();
          return;
        }
        if (part === "tower") onPowerToggle();
        else if (part === "screen" || part === "monitor") {
          const t = screenTarget();
          if (t) onUseScreen(t);
        }
      }}
    />
  );
}

/** Flies the camera to the monitor and back; OrbitControls are paused while zoomed. */
function CameraDirector({ target, controls }: { target: ScreenTarget | null; controls: React.RefObject<OrbitControlsImpl> }) {
  const { camera, size } = useThree();
  const home = useRef<THREE.Vector3 | null>(null);
  const look = useRef(new THREE.Vector3());
  const returning = useRef(false);

  useEffect(() => {
    const c = controls.current;
    if (target) {
      if (!home.current) home.current = camera.position.clone();
      look.current.copy(c ? c.target : new THREE.Vector3());
      if (c) c.enabled = false;
      returning.current = false;
    } else if (home.current) {
      returning.current = true;
    }
  }, [target, camera, controls]);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    if (target) {
      const half = THREE.MathUtils.degToRad(cam.fov / 2);
      const aspect = size.width / Math.max(size.height, 1);
      const dist = Math.max(target.height / 2 / Math.tan(half), target.width / 2 / (Math.tan(half) * aspect)) * 1.24;
      const dest = target.center.clone().addScaledVector(target.normal, dist);
      cam.position.lerp(dest, 1 - Math.exp(-5 * dt));
      look.current.lerp(target.center, 1 - Math.exp(-6 * dt));
      cam.lookAt(look.current);
    } else if (returning.current && home.current) {
      cam.position.lerp(home.current, 1 - Math.exp(-5 * dt));
      look.current.lerp(new THREE.Vector3(0, 0, 0), 1 - Math.exp(-6 * dt));
      cam.lookAt(look.current);
      if (cam.position.distanceTo(home.current) < 0.02) {
        cam.position.copy(home.current);
        returning.current = false;
        home.current = null;
        const c = controls.current;
        if (c) {
          c.enabled = true;
          c.update();
        }
      }
    }
  });
  return null;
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
  zoomed: boolean;
  power: boolean;
  onZoom: (zoomed: boolean) => void;
  onPower: (on: boolean) => void;
  onReady: () => void;
  onLost: () => void;
};

export default function WorkstationCanvas({ compact, isLight, running, zoomed, power, onZoom, onPower, onReady, onLost }: WorkstationProps) {
  const pal = isLight ? LIGHT : DARK;
  const streamFrom = useMemo(() => [new THREE.Vector3(...AI_POS), new THREE.Vector3(...SUPPORT_POS)], []);
  const controls = useRef<OrbitControlsImpl>(null);
  const [target, setTarget] = useState<ScreenTarget | null>(null);
  const os = useMemo(() => new MoizOS(), []);
  useEffect(() => () => os.dispose(), [os]);

  // OS <-> page wiring
  useEffect(() => {
    os.interactive = zoomed;
    os.onExit = () => onZoom(false);
    os.onNavigate = (id) => {
      onZoom(false);
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 700);
    };
    if (!zoomed) setTarget(null);
  }, [os, zoomed, onZoom]);

  useEffect(() => {
    os.setPower(power, performance.now() / 1000);
  }, [os, power]);

  // Keyboard goes to the OS while the user is at the computer.
  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onZoom(false);
        return;
      }
      if (os.key(e)) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed, os, onZoom]);

  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    []
  );

  const useScreen = useCallback(
    (t: ScreenTarget) => {
      setTarget(t);
      onZoom(true);
    },
    [onZoom]
  );

  return (
    <Canvas
      frameloop={running || zoomed ? "always" : "never"}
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
      onPointerMissed={() => {
        if (zoomed) onZoom(false);
      }}
      aria-label="Interactive 3D computer — click the monitor to use it, click the PC to power it on or off"
      role="img"
    >
      <hemisphereLight intensity={isLight ? 1.1 : 0.55} groundColor="#05060f" />
      <spotLight position={[-20, 50, 10]} angle={0.12} penumbra={1} intensity={isLight ? 9000 : 6000} castShadow shadow-mapSize={1024} />
      <pointLight position={[2, 2, 2]} intensity={power ? 18 : 5} color={C.ai} />
      <pointLight position={[0, 3, -5]} intensity={power ? 14 : 4} color={C.support} />
      <Suspense fallback={<LoadingProgress />}>
        <OrbitControls
          ref={controls}
          enablePan={false}
          enableZoom={false}
          enableDamping
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 2}
          minAzimuthAngle={AZIMUTH - 0.45}
          maxAzimuthAngle={AZIMUTH + 0.4}
        />
        <CameraDirector target={zoomed ? target : null} controls={controls} />
        <group position={[0, 1.15, 0]}>
        <Computer
          compact={compact}
          os={os}
          power={power}
          zoomed={zoomed}
          onLoaded={onReady}
          onUseScreen={useScreen}
          onExit={() => onZoom(false)}
          onPowerToggle={() => onPower(!power)}
        />
        <group key={isLight ? "l" : "d"} visible={!zoomed && power}>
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
        </group>
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(WORKSTATION_MODEL);
