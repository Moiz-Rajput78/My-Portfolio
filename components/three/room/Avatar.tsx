"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { HotId } from "./kit";
import { STATIONS, findPath, type Pose, type StationId } from "./nav";

/** Colours */
const SKIN = "#c48a62";
const SKIN_D = "#b07650";
const HOODIE = "#2b2f36";
const JEANS = "#2a3a55";
const LIME = "#d0ff3e";

/* Limb lengths (m) → standing pelvis height 0.92 */
const THIGH = 0.43;
const SHIN = 0.47;

type Joints = { armL: number; armR: number; elL: number; elR: number; thL: number; thR: number; knL: number; knR: number; lean: number; headX: number; headY: number; armZL: number; armZR: number };

/** Target joint angles per pose (x-rotations: negative swings a limb forward). */
const POSES: Record<Pose, Joints> = {
  idle: { armL: 0.06, armR: 0.06, elL: -0.18, elR: -0.18, thL: 0, thR: 0, knL: 0, knR: 0, lean: 0, headX: 0, headY: 0, armZL: 0.08, armZR: -0.08 },
  type: { armL: -0.6, armR: -0.6, elL: -0.95, elR: -0.95, thL: -1.5, thR: -1.5, knL: 1.5, knR: 1.5, lean: 0.12, headX: 0.12, headY: 0, armZL: 0.05, armZR: -0.05 },
  write: { armL: 0.1, armR: -2.0, elL: -0.2, elR: -0.7, thL: 0, thR: 0, knL: 0, knR: 0, lean: 0.04, headX: -0.05, headY: 0.2, armZL: 0.08, armZR: -0.1 },
  reach: { armL: 0.08, armR: -2.55, elL: -0.2, elR: -0.12, thL: 0, thR: 0, knL: 0, knR: 0, lean: 0.06, headX: -0.1, headY: 0, armZL: 0.08, armZR: -0.12 },
  phone: { armL: 0.06, armR: -0.85, elL: -0.18, elR: -2.45, thL: 0, thR: 0, knL: 0, knR: 0, lean: 0, headX: 0, headY: 0.18, armZL: 0.08, armZR: -0.15 },
  sit: { armL: -0.35, armR: -0.35, elL: -1.05, elR: -1.05, thL: -1.52, thR: -1.52, knL: 1.55, knR: 1.55, lean: -0.1, headX: 0, headY: 0.2, armZL: 0.12, armZR: -0.12 },
  look: { armL: 0.06, armR: 0.06, elL: -0.2, elR: -0.2, thL: 0, thR: 0, knL: 0, knR: 0, lean: 0, headX: -0.05, headY: -0.25, armZL: 0.08, armZR: -0.08 },
};

const FIRST_PERSON: HotId[] = ["work", "game", "tasks"];
const SPEED = 1.7;
const HOME_START: [number, number] = [-3.55, 1.4];

const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};

type Props = { station: StationId; focus: HotId | null; entered: boolean };

export default function Avatar({ station, focus, entered }: Props) {
  const root = useRef<THREE.Group>(null);
  const hips = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const elL = useRef<THREE.Group>(null);
  const elR = useRef<THREE.Group>(null);
  const thL = useRef<THREE.Group>(null);
  const thR = useRef<THREE.Group>(null);
  const knL = useRef<THREE.Group>(null);
  const knR = useRef<THREE.Group>(null);

  // motion state kept in a ref so frames don't re-render React
  const s = useRef({
    x: HOME_START[0],
    z: HOME_START[1],
    yaw: Math.PI / 2,
    path: [] as [number, number][],
    mode: "idle" as "idle" | "walk" | "slide" | "at",
    target: "home" as StationId,
    cur: { ...POSES.idle } as Joints,
    hip: 0.92,
    phase: 0,
    started: false,
    t0: 0,
    hide: false,
  });

  // route to a station whenever the requested one changes (after the visitor has come in)
  useEffect(() => {
    const st = s.current;
    st.target = station;
    if (!entered || !st.started) return; // before he appears, just remember where he should go
    st.path = findPath([st.x, st.z], STATIONS[station].approach).slice(1);
    st.mode = st.path.length ? "walk" : STATIONS[station].final ? "slide" : "at";
  }, [station, entered]);

  useEffect(() => {
    const st = s.current;
    st.hide = false;
  }, [focus]);

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1); // kinematic motion: a larger cap than a physics step keeps him on schedule on slow machines
    const st = s.current;
    const g = root.current;
    if (!g || !hips.current) return;

    // appear when the door starts opening, then walk in
    if (entered && !st.started) {
      st.started = true;
      st.t0 = clock.getElapsedTime();
      // honour a station requested before he appeared (deep link / early click); otherwise walk to the rug
      if (!st.path.length) st.path = findPath(HOME_START, STATIONS[st.target].approach).slice(1);
      st.mode = "idle";
    }
    g.visible = st.started && clock.getElapsedTime() - st.t0 > 0.7;
    if (st.started && st.mode === "idle" && clock.getElapsedTime() - st.t0 > 0.9 && st.path.length) st.mode = "walk";

    const spec = STATIONS[st.target];
    let tgt: Joints = POSES[spec.pose];
    let hipT = spec.hip;
    let yawT = spec.yaw;

    if (st.mode === "walk" && st.path.length) {
      const [wx, wz] = st.path[0];
      const dx = wx - st.x,
        dz = wz - st.z;
      const d = Math.hypot(dx, dz);
      const step = SPEED * dt;
      if (d <= step) {
        st.x = wx;
        st.z = wz;
        st.path.shift();
        if (!st.path.length) st.mode = spec.final ? "slide" : "at";
      } else {
        st.x += (dx / d) * step;
        st.z += (dz / d) * step;
        yawT = Math.atan2(dx, dz);
      }
      st.phase += dt * SPEED * 6.2;
      const sw = Math.sin(st.phase);
      const c = Math.cos(st.phase);
      tgt = {
        ...POSES.idle,
        thL: -sw * 0.62,
        thR: sw * 0.62,
        knL: Math.max(0, c) * 0.85,
        knR: Math.max(0, -c) * 0.85,
        armL: sw * 0.55,
        armR: -sw * 0.55,
        elL: -0.25 - Math.max(0, -sw) * 0.4,
        elR: -0.25 - Math.max(0, sw) * 0.4,
        lean: 0.06,
      };
      hipT = 0.92 - Math.abs(sw) * 0.02;
    } else if (st.mode === "slide" && spec.final) {
      // last step: slide into the chair / onto the sofa, turning to face the right way
      const [fx, fz] = spec.final;
      const dx = fx - st.x,
        dz = fz - st.z;
      const d = Math.hypot(dx, dz);
      const step = 0.9 * dt;
      if (d <= step) {
        st.x = fx;
        st.z = fz;
        st.mode = "at";
      } else {
        st.x += (dx / d) * step;
        st.z += (dz / d) * step;
      }
    }

    // idle: gentle breathing + small head turns
    if (st.mode === "at" || st.mode === "idle") {
      const t = clock.getElapsedTime();
      tgt = { ...tgt, lean: tgt.lean + Math.sin(t * 1.6) * 0.012, headY: tgt.headY + Math.sin(t * 0.5) * 0.12 };
      if (spec.pose === "type") {
        // fingers hammering: little forearm jitter
        tgt = { ...tgt, elL: tgt.elL + Math.sin(t * 17) * 0.06, elR: tgt.elR + Math.sin(t * 13 + 1) * 0.06 };
      }
      if (spec.pose === "write") tgt = { ...tgt, elR: tgt.elR + Math.sin(t * 6) * 0.15, armR: tgt.armR + Math.sin(t * 3) * 0.06 };
      if (spec.pose === "reach") tgt = { ...tgt, elR: tgt.elR + Math.sin(t * 2.5) * 0.05 };
    }

    // ease everything (joints, pelvis, facing)
    const k = Math.min(1, dt * 9);
    const c = st.cur;
    (Object.keys(tgt) as (keyof Joints)[]).forEach((j) => {
      c[j] += (tgt[j] - c[j]) * k;
    });
    st.hip += (hipT - st.hip) * Math.min(1, dt * 7);
    st.yaw += angDiff(st.yaw, yawT) * Math.min(1, dt * (st.mode === "walk" ? 10 : 6));

    g.position.set(st.x, 0, st.z);
    g.rotation.y = st.yaw;
    hips.current.position.y = st.hip;
    if (torso.current) torso.current.rotation.x = c.lean;
    if (head.current) {
      head.current.rotation.x = c.headX;
      head.current.rotation.y = c.headY;
    }
    if (armL.current) {
      armL.current.rotation.x = c.armL;
      armL.current.rotation.z = c.armZL;
    }
    if (armR.current) {
      armR.current.rotation.x = c.armR;
      armR.current.rotation.z = c.armZR;
    }
    if (elL.current) elL.current.rotation.x = c.elL;
    if (elR.current) elR.current.rotation.x = c.elR;
    if (thL.current) thL.current.rotation.x = c.thL;
    if (thR.current) thR.current.rotation.x = c.thR;
    if (knL.current) knL.current.rotation.x = c.knL;
    if (knR.current) knR.current.rotation.x = c.knR;

    // hide while the camera IS his eyes (monitor / notebook close-ups), once he has sat down
    if (focus && FIRST_PERSON.includes(focus) && st.mode === "at") g.visible = false;
  });

  const m = (c: string, r = 0.75, metal = 0) => <meshStandardMaterial color={c} roughness={r} metalness={metal} />;

  return (
    <group ref={root} visible={false} position={[HOME_START[0], 0, HOME_START[1]]}>
      <group ref={hips} position={[0, 0.92, 0]}>
        {/* pelvis */}
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.16, 0.19]} />
          {m(JEANS, 0.85)}
        </mesh>

        {/* upper body */}
        <group ref={torso} position={[0, 0.05, 0]}>
          <mesh position={[0, 0.27, 0]} castShadow>
            <boxGeometry args={[0.36, 0.52, 0.21]} />
            {m(HOODIE, 0.9)}
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[0.4, 0.1, 0.22]} />
            {m(HOODIE, 0.9)}
          </mesh>
          {/* kangaroo pocket + drawstrings + hem */}
          <mesh position={[0, 0.07, 0.108]}>
            <boxGeometry args={[0.24, 0.1, 0.012]} />
            {m("#242830", 0.9)}
          </mesh>
          {[-0.04, 0.04].map((x) => (
            <mesh key={x} position={[x, 0.37, 0.112]}>
              <cylinderGeometry args={[0.004, 0.004, 0.14, 6]} />
              {m(LIME, 0.6)}
            </mesh>
          ))}
          <mesh position={[0, 0.0, 0]}>
            <boxGeometry args={[0.375, 0.04, 0.215]} />
            {m("#22262c", 0.9)}
          </mesh>
          {/* hood bunched behind the neck */}
          <mesh position={[0, 0.58, -0.05]} rotation={[Math.PI / 2.3, 0, 0]} castShadow>
            <torusGeometry args={[0.1, 0.04, 10, 20]} />
            {m(HOODIE, 0.9)}
          </mesh>
          {/* neck */}
          <mesh position={[0, 0.6, 0.0]} castShadow>
            <cylinderGeometry args={[0.045, 0.05, 0.08, 14]} />
            {m(SKIN, 0.7)}
          </mesh>

          {/* head */}
          <group ref={head} position={[0, 0.72, 0]}>
            <mesh castShadow scale={[1, 1.1, 1.02]}>
              <sphereGeometry args={[0.1, 28, 22]} />
              {m(SKIN, 0.65)}
            </mesh>
            {/* stubble on the lower face + moustache */}
            <mesh scale={[1.012, 1.11, 1.032]}>
              <sphereGeometry args={[0.1, 28, 14, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4]} />
              <meshStandardMaterial color="#241c18" roughness={1} transparent opacity={0.72} />
            </mesh>
            <mesh position={[0, -0.04, 0.097]}>
              <boxGeometry args={[0.06, 0.012, 0.014]} />
              {m("#16110f", 1)}
            </mesh>
            {/* hair */}
            <mesh position={[0, 0.012, -0.004]} scale={[1.02, 1.13, 1.06]} rotation={[-0.15, 0, 0]} castShadow>
              <sphereGeometry args={[0.103, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              {m("#14100e", 0.9)}
            </mesh>
            <mesh position={[0, 0.07, 0.07]} rotation={[0.5, 0, 0]}>
              <boxGeometry args={[0.15, 0.03, 0.05]} />
              {m("#14100e", 0.9)}
            </mesh>
            {[-1, 1].map((sg) => (
              <group key={sg}>
                {/* eyes */}
                <mesh position={[0.036 * sg, 0.015, 0.088]}>
                  <sphereGeometry args={[0.0145, 14, 12]} />
                  {m("#f4f1ec", 0.3)}
                </mesh>
                <mesh position={[0.036 * sg, 0.015, 0.1]}>
                  <sphereGeometry args={[0.0085, 12, 10]} />
                  {m("#17110e", 0.2)}
                </mesh>
                {/* brows + ears + sideburns */}
                <mesh position={[0.037 * sg, 0.042, 0.095]} rotation={[0, 0, -0.1 * sg]}>
                  <boxGeometry args={[0.032, 0.007, 0.01]} />
                  {m("#17110e", 1)}
                </mesh>
                <mesh position={[0.103 * sg, 0.0, 0.0]} scale={[0.5, 1, 0.8]}>
                  <sphereGeometry args={[0.022, 10, 10]} />
                  {m(SKIN_D, 0.7)}
                </mesh>
                <mesh position={[0.098 * sg, 0.0, 0.015]}>
                  <boxGeometry args={[0.008, 0.07, 0.03]} />
                  {m("#17110e", 1)}
                </mesh>
              </group>
            ))}
            <mesh position={[0, -0.008, 0.103]}>
              <sphereGeometry args={[0.0155, 12, 10]} />
              {m(SKIN_D, 0.7)}
            </mesh>
          </group>

          {/* arms (shoulder pivot → elbow pivot → hand) */}
          {[
            { ref: armL, el: elL, x: 0.225 },
            { ref: armR, el: elR, x: -0.225 },
          ].map(({ ref, el, x }) => (
            <group key={x} ref={ref} position={[x, 0.5, 0]}>
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.046, 0.04, 0.3, 12]} />
                {m(HOODIE, 0.9)}
              </mesh>
              <mesh position={[0, 0, 0]} castShadow>
                <sphereGeometry args={[0.052, 12, 10]} />
                {m(HOODIE, 0.9)}
              </mesh>
              <group ref={el} position={[0, -0.29, 0]}>
                <mesh position={[0, -0.13, 0]} castShadow>
                  <cylinderGeometry args={[0.04, 0.036, 0.27, 12]} />
                  {m(HOODIE, 0.9)}
                </mesh>
                <mesh position={[0, -0.26, 0]}>
                  <cylinderGeometry args={[0.037, 0.037, 0.04, 12]} />
                  {m("#22262c", 0.9)}
                </mesh>
                <mesh position={[0, -0.325, 0.005]} castShadow>
                  <boxGeometry args={[0.07, 0.1, 0.038]} />
                  {m(SKIN, 0.65)}
                </mesh>
                <mesh position={[x > 0 ? -0.04 : 0.04, -0.3, 0.02]} rotation={[0, 0, x > 0 ? 0.4 : -0.4]}>
                  <boxGeometry args={[0.02, 0.05, 0.02]} />
                  {m(SKIN, 0.65)}
                </mesh>
              </group>
            </group>
          ))}
        </group>

        {/* legs (hip pivot → knee pivot → shoe) */}
        {[
          { th: thL, kn: knL, x: 0.09 },
          { th: thR, kn: knR, x: -0.09 },
        ].map(({ th, kn, x }) => (
          <group key={x} ref={th} position={[x, -0.04, 0]}>
            <mesh position={[0, -THIGH / 2, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.062, THIGH, 14]} />
              {m(JEANS, 0.85)}
            </mesh>
            <group ref={kn} position={[0, -THIGH, 0]}>
              <mesh position={[0, -SHIN / 2, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.05, SHIN, 14]} />
                {m(JEANS, 0.85)}
              </mesh>
              <mesh position={[0, -SHIN - 0.025, 0.06]} castShadow>
                <boxGeometry args={[0.1, 0.06, 0.26]} />
                {m("#f1f1ee", 0.5)}
              </mesh>
              <mesh position={[0, -SHIN - 0.058, 0.06]}>
                <boxGeometry args={[0.104, 0.018, 0.266]} />
                {m("#d9d9d4", 0.8)}
              </mesh>
              <mesh position={[0, -SHIN - 0.02, 0.1]}>
                <boxGeometry args={[0.102, 0.012, 0.09]} />
                {m(LIME, 0.6)}
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
