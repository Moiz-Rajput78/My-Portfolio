/**
 * Walking for the visitor: a small grid A* over the room's floor, plus the named spots he walks to.
 * Coordinates are metres on the floor plane: [x, z].
 */

export type Pose = "idle" | "type" | "reach" | "phone" | "write" | "sit" | "look";
export type StationId = "home" | "work" | "game" | "tasks" | "about" | "experience" | "call" | "board" | "sofa" | "music" | "lampDesk" | "lampFloor";
type P2 = [number, number];

export type Station = {
  /** where the path ends (always a free cell) */
  approach: P2;
  /** optional last step that may cross furniture (sliding into a chair / onto the sofa) */
  final?: P2;
  yaw: number;
  pose: Pose;
  /** pelvis height; 0.92 = standing */
  hip: number;
};

const CHAIR_SIT: P2 = [-1.0, -1.18];
export const STATIONS: Record<StationId, Station> = {
  home: { approach: [0.05, 0.75], yaw: 0.77, pose: "idle", hip: 0.92 },
  work: { approach: [-1.0, -0.6], final: CHAIR_SIT, yaw: Math.PI, pose: "type", hip: 0.58 },
  game: { approach: [-1.0, -0.6], final: CHAIR_SIT, yaw: Math.PI, pose: "type", hip: 0.58 },
  tasks: { approach: [-1.0, -0.6], final: CHAIR_SIT, yaw: Math.PI, pose: "write", hip: 0.58 },
  about: { approach: [-1.95, 0.3], yaw: -2.46, pose: "reach", hip: 0.92 },
  experience: { approach: [0.32, -1.4], yaw: Math.PI, pose: "look", hip: 0.92 },
  call: { approach: [1.6, -0.35], yaw: Math.PI / 2, pose: "phone", hip: 0.92 },
  board: { approach: [-0.75, 2.1], yaw: -1.97, pose: "write", hip: 0.92 },
  // sofa under the window, facing +z (toward the camera); he sits on the left cushion
  sofa: { approach: [0.55, -0.9], final: [1.1, -1.72], yaw: 0, pose: "sit", hip: 0.5 },
  music: { approach: [-0.3, -1.3], yaw: Math.PI, pose: "reach", hip: 0.92 },
  lampDesk: { approach: [-0.3, -1.3], yaw: Math.PI, pose: "reach", hip: 0.92 },
  lampFloor: { approach: [2.15, -1.0], yaw: Math.PI / 2, pose: "reach", hip: 0.92 },
};

/** Furniture footprints [x0, x1, z0, z1] (metres). */
const OBSTACLES: [number, number, number, number][] = [
  [-1.95, -0.05, -2.4, -1.68], // desk
  [-1.4, -0.6, -1.75, -0.85], // chair
  [-2.8, -2.45, -1.1, -0.1], // bookshelf
  [0.7, 2.2, -2.4, -1.4], // sofa (under the window)
  [1.92, 2.48, -0.68, -0.12], // side table
  [1.05, 1.85, -1.05, -0.55], // coffee table
  [-2.1, -1.1, 1.35, 2.4], // easel
  [2.25, 2.75, -2.25, -1.65], // plant
  [2.42, 2.68, -1.28, -1.02], // floor lamp
  [-2.65, -2.35, -2.05, -1.75], // bin
];
const PAD = 0.17;

const CS = 0.12;
const X0 = -3.75;
const Z0 = -2.4;
const NX = Math.ceil((2.75 - X0) / CS);
const NZ = Math.ceil(4.8 / CS);

let blocked: Uint8Array | null = null;
function grid() {
  if (blocked) return blocked;
  blocked = new Uint8Array(NX * NZ);
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const x = X0 + (i + 0.5) * CS;
      const z = Z0 + (j + 0.5) * CS;
      let b = false;
      if (z < -2.28 || z > 2.28 || x > 2.68) b = true;
      // left wall at x = -2.8 is open only through the door (z 0.95–1.85)
      if (x < -2.66 && (z < 1.12 || z > 1.68)) b = true;
      if (x < -3.65) b = true;
      for (const [a, c, d, e] of OBSTACLES) if (x > a - PAD && x < c + PAD && z > d - PAD && z < e + PAD) b = true;
      blocked[j * NX + i] = b ? 1 : 0;
    }
  return blocked;
}

const cellOf = (p: P2): [number, number] => [Math.min(NX - 1, Math.max(0, Math.floor((p[0] - X0) / CS))), Math.min(NZ - 1, Math.max(0, Math.floor((p[1] - Z0) / CS)))];
const center = (i: number, j: number): P2 => [X0 + (i + 0.5) * CS, Z0 + (j + 0.5) * CS];

function nearestFree(c: [number, number]): [number, number] {
  const g = grid();
  if (!g[c[1] * NX + c[0]]) return c;
  for (let r = 1; r < 12; r++)
    for (let dj = -r; dj <= r; dj++)
      for (let di = -r; di <= r; di++) {
        const i = c[0] + di,
          j = c[1] + dj;
        if (i < 0 || j < 0 || i >= NX || j >= NZ) continue;
        if (!g[j * NX + i]) return [i, j];
      }
  return c;
}

function lineClear(a: P2, b: P2) {
  const g = grid();
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (CS * 0.5));
  for (let k = 0; k <= n; k++) {
    const t = k / Math.max(1, n);
    const [i, j] = cellOf([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    if (g[j * NX + i]) return false;
  }
  return true;
}

/** Shortest walkable route; start/end are snapped to free cells and the route is straightened. */
export function findPath(from: P2, to: P2): P2[] {
  const g = grid();
  const s = nearestFree(cellOf(from));
  const e = nearestFree(cellOf(to));
  const key = (i: number, j: number) => j * NX + i;
  const gScore = new Map<number, number>([[key(...s), 0]]);
  const came = new Map<number, number>();
  const open: [number, number, number][] = [[s[0], s[1], 0]]; // i, j, f
  const h = (i: number, j: number) => Math.hypot(i - e[0], j - e[1]);
  const done = new Set<number>();
  let found = false;
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) if (open[k][2] < open[bi][2]) bi = k;
    const [ci, cj] = open.splice(bi, 1)[0];
    const ck = key(ci, cj);
    if (done.has(ck)) continue;
    done.add(ck);
    if (ci === e[0] && cj === e[1]) {
      found = true;
      break;
    }
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = ci + di,
          nj = cj + dj;
        if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ || g[key(ni, nj)]) continue;
        if (di && dj && (g[key(ci + di, cj)] || g[key(ci, cj + dj)])) continue; // no corner cutting
        const nk = key(ni, nj);
        const t = (gScore.get(ck) ?? 0) + Math.hypot(di, dj);
        if (t < (gScore.get(nk) ?? Infinity)) {
          gScore.set(nk, t);
          came.set(nk, ck);
          open.push([ni, nj, t + h(ni, nj)]);
        }
      }
  }
  if (!found) return [to];
  const cells: P2[] = [];
  let k: number | undefined = key(...e);
  while (k !== undefined) {
    cells.push(center(k % NX, Math.floor(k / NX)));
    k = came.get(k);
  }
  cells.reverse();
  // string-pull: drop waypoints that have a clear line to a later one
  const out: P2[] = [];
  let a = 0;
  out.push(cells[0]);
  while (a < cells.length - 1) {
    let b = cells.length - 1;
    while (b > a + 1 && !lineClear(cells[a], cells[b])) b--;
    out.push(cells[b]);
    a = b;
  }
  return out;
}
