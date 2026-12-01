import * as THREE from "three";
import { ARABIC_PHRASE, CN_PHRASE, HELLO, JP_PROVERB, URDU_QUOTE, WELCOME, font } from "./langs";

/**
 * Procedural textures drawn with the 2D canvas — no image assets. Everything is client-only
 * (the scene is loaded with ssr:false) and generated once per page load (see `once`).
 */

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
type Opts = { repeat?: [number, number]; srgb?: boolean };

const cache = new Map<string, unknown>();
/** Memoise a generator so remounts/hot reloads never redraw big canvases. */
export function once<T>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvasTex(w: number, h: number, draw: Draw, o: Opts = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (o.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(o.repeat[0], o.repeat[1]);
  }
  return t;
}

/* ------------------------------------------------------------------ */
/* Floor: oak planks with grain, knots and staggered joints            */
/* ------------------------------------------------------------------ */

export function floorTextures(repeat: [number, number]) {
  return once(`floor:${repeat}`, () => {
    const W = 2048,
      H = 1024,
      ROWS = 8,
      RH = H / ROWS;
    const plan = (g: CanvasRenderingContext2D, bump: boolean) => {
      const r = mulberry32(42);
      g.fillStyle = bump ? "#8a8a8a" : "#9b6f45";
      g.fillRect(0, 0, W, H);
      for (let row = 0; row < ROWS; row++) {
        const y0 = row * RH;
        let x = -r() * 900;
        while (x < W) {
          const len = 900 + r() * 1100;
          const tone = r();
          const hue = 28 + tone * 8,
            sat = 24 + tone * 12,
            lit = 38 + tone * 13;
          const grad = g.createLinearGradient(0, y0, 0, y0 + RH);
          if (bump) {
            const v = 120 + tone * 30;
            grad.addColorStop(0, `rgb(${v},${v},${v})`);
            grad.addColorStop(1, `rgb(${v - 12},${v - 12},${v - 12})`);
          } else {
            grad.addColorStop(0, `hsl(${hue},${sat}%,${lit + 3}%)`);
            grad.addColorStop(1, `hsl(${hue - 2},${sat}%,${lit - 3}%)`);
          }
          g.fillStyle = grad;
          g.fillRect(x, y0, len, RH);
          // grain
          for (let k = 0; k < 46; k++) {
            const gy = y0 + 4 + r() * (RH - 8);
            g.beginPath();
            g.moveTo(x, gy);
            const amp = 1 + r() * 2.5,
              ph = r() * 6;
            for (let gx = 0; gx <= len; gx += 24) g.lineTo(x + gx, gy + Math.sin(gx * 0.012 + ph) * amp);
            g.strokeStyle = bump
              ? `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0,${0.05 + r() * 0.07})`
              : `rgba(${40 + r() * 30},${22 + r() * 16},${8 + r() * 8},${0.05 + r() * 0.13})`;
            g.lineWidth = 0.6 + r() * 1.6;
            g.stroke();
          }
          // knot
          if (r() > 0.78) {
            const kx = x + 120 + r() * (len - 240),
              ky = y0 + RH * (0.3 + r() * 0.4);
            for (let q = 5; q >= 1; q--) {
              g.beginPath();
              g.ellipse(kx, ky, q * 9, q * 4.5, 0, 0, Math.PI * 2);
              g.strokeStyle = bump ? "rgba(0,0,0,.25)" : `rgba(50,28,10,${0.12 + q * 0.04})`;
              g.lineWidth = 1.2;
              g.stroke();
            }
          }
          // joint
          g.fillStyle = bump ? "#101010" : "rgba(28,16,8,.85)";
          g.fillRect(x - 1.5, y0, 3, RH);
          x += len;
        }
        // row gap
        g.fillStyle = bump ? "#0c0c0c" : "rgba(26,15,8,.9)";
        g.fillRect(0, y0 - 1.5, W, 3);
      }
    };
    const map = canvasTex(W, H, (g) => plan(g, false), { repeat });
    const bump = canvasTex(W, H, (g) => plan(g, true), { repeat, srgb: false });
    return { map, bump };
  });
}

/* ------------------------------------------------------------------ */
/* Wall plaster                                                        */
/* ------------------------------------------------------------------ */

export function plasterTextures(repeat: [number, number], base = "#e9e3d6") {
  return once(`plaster:${repeat}:${base}`, () => {
    const S = 512;
    const draw = (bump: boolean): Draw => (g) => {
      g.fillStyle = bump ? "#808080" : base;
      g.fillRect(0, 0, S, S);
      const img = g.getImageData(0, 0, S, S);
      const r = mulberry32(7);
      for (let i = 0; i < img.data.length; i += 4) {
        const n = (r() - 0.5) * (bump ? 70 : 12);
        img.data[i] += n;
        img.data[i + 1] += n;
        img.data[i + 2] += n;
      }
      g.putImageData(img, 0, 0);
      // soft blotches
      for (let i = 0; i < 90; i++) {
        const x = r() * S,
          y = r() * S,
          rad = 18 + r() * 60;
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, bump ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.04)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    };
    return { map: canvasTex(S, S, draw(false), { repeat }), bump: canvasTex(S, S, draw(true), { repeat, srgb: false }) };
  });
}

/* ------------------------------------------------------------------ */
/* Walnut (desk top, shelves)                                          */
/* ------------------------------------------------------------------ */

export function woodTexture(key: string, base: [number, number, number], repeat: [number, number] = [1, 1], seed = 3) {
  return once(`wood:${key}`, () => {
    const W = 1024,
      H = 512;
    return canvasTex(
      W,
      H,
      (g) => {
        const r = mulberry32(seed);
        g.fillStyle = `hsl(${base[0]},${base[1]}%,${base[2]}%)`;
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 260; i++) {
          const y = r() * H,
            amp = 2 + r() * 10,
            ph = r() * 8,
            fr = 0.004 + r() * 0.01;
          g.beginPath();
          g.moveTo(0, y);
          for (let x = 0; x <= W; x += 16) g.lineTo(x, y + Math.sin(x * fr + ph) * amp);
          const dark = r() > 0.4;
          g.strokeStyle = dark ? `rgba(20,10,4,${0.05 + r() * 0.16})` : `rgba(255,220,170,${0.03 + r() * 0.07})`;
          g.lineWidth = 0.6 + r() * 2.4;
          g.stroke();
        }
      },
      { repeat }
    );
  });
}

/* ------------------------------------------------------------------ */
/* Rug (woven geometric pattern)                                       */
/* ------------------------------------------------------------------ */

export function rugTexture() {
  return once("rug", () => {
    const W = 1024,
      H = 704;
    return canvasTex(W, H, (g) => {
      g.fillStyle = "#e8dfcc";
      g.fillRect(0, 0, W, H);
      // borders
      const band = (inset: number, w: number, col: string) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      };
      band(22, 26, "#1f2a44");
      band(64, 8, "#c9d86a");
      band(82, 4, "#1f2a44");
      // diamond lattice
      const cx = W / 2,
        cy = H / 2;
      for (let ix = -5; ix <= 5; ix++) {
        for (let iy = -3; iy <= 3; iy++) {
          const x = cx + ix * 110,
            y = cy + iy * 110 + (ix % 2 ? 55 : 0);
          if (x < 130 || x > W - 130 || y < 130 || y > H - 130) continue;
          g.beginPath();
          g.moveTo(x, y - 46);
          g.lineTo(x + 46, y);
          g.lineTo(x, y + 46);
          g.lineTo(x - 46, y);
          g.closePath();
          g.fillStyle = (ix + iy) % 2 ? "#1f2a44" : "#c9d86a";
          g.globalAlpha = 0.9;
          g.fill();
          g.globalAlpha = 1;
          g.beginPath();
          g.moveTo(x, y - 20);
          g.lineTo(x + 20, y);
          g.lineTo(x, y + 20);
          g.lineTo(x - 20, y);
          g.closePath();
          g.fillStyle = "#e8dfcc";
          g.fill();
        }
      }
      // weave
      const r = mulberry32(11);
      for (let y = 0; y < H; y += 3) {
        g.fillStyle = `rgba(0,0,0,${0.035 + r() * 0.03})`;
        g.fillRect(0, y, W, 1);
      }
      for (let x = 0; x < W; x += 3) {
        g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.03})`;
        g.fillRect(x, 0, 1, H);
      }
    });
  });
}

/** Fine woven fabric (chair / armchair). */
export function fabricTexture(key: string, base: string, repeat: [number, number] = [4, 4]) {
  return once(`fabric:${key}`, () =>
    canvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
        const r = mulberry32(5);
        for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
          g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${0.03 + r() * 0.05})`;
          g.fillRect(x, y, 3, 3);
        }
        g.strokeStyle = "rgba(0,0,0,.12)";
        for (let i = 0; i < w; i += 4) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i, h);
          g.stroke();
        }
      },
      { repeat }
    )
  );
}

/* ------------------------------------------------------------------ */
/* Books                                                               */
/* ------------------------------------------------------------------ */

/** Greyscale spine relief (bands, label); multiplied by the book colour. */
export function spineTexture() {
  return once("spine", () =>
    canvasTex(
      64,
      256,
      (g, w, h) => {
        g.fillStyle = "#f0f0f0";
        g.fillRect(0, 0, w, h);
        const r = mulberry32(9);
        const band = (y: number, hh: number, v: number) => {
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect(0, y, w, hh);
        };
        band(14, 3, 150);
        band(22, 1.5, 175);
        band(h - 20, 3, 150);
        band(h - 28, 1.5, 175);
        // title blocks
        g.fillStyle = "rgb(205,205,205)";
        g.fillRect(14, 70, 36, 110);
        for (let i = 0; i < 6; i++) {
          g.fillStyle = `rgb(${130 + r() * 40},${130 + r() * 40},${130 + r() * 40})`;
          g.fillRect(18, 78 + i * 16, 10 + r() * 24, 5);
        }
        // wear
        for (let i = 0; i < 70; i++) {
          g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
          g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 14);
        }
      },
      {}
    )
  );
}

export function pagesTexture() {
  return once("pages", () =>
    canvasTex(
      64,
      64,
      (g, w, h) => {
        g.fillStyle = "#efe7d3";
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          g.fillStyle = `rgba(120,100,70,${y % 4 ? 0.14 : 0.06})`;
          g.fillRect(0, y, w, 1);
        }
      },
      {}
    )
  );
}

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */

const MONO = "ui-monospace, Menlo, Consolas, 'DejaVu Sans Mono', monospace";

/** VS Code–style editor window. `cursorOn` toggles the caret so the screen can blink. */
export const IDE_CHARS = 400; // enough to reveal the whole sample file

export function drawIde(g: CanvasRenderingContext2D, w: number, h: number, cursorOn: boolean, typed = IDE_CHARS) {
  g.fillStyle = "#1e1e1e";
  g.fillRect(0, 0, w, h);
  // title bar
  g.fillStyle = "#323233";
  g.fillRect(0, 0, w, 30);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(20 + i * 22, 15, 6, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = "#9d9d9d";
  g.font = `500 13px ${MONO}`;
  g.fillText("agent.py — moiz-portfolio — Visual Studio Code", w / 2 - 170, 20);
  // activity bar + explorer
  g.fillStyle = "#333333";
  g.fillRect(0, 30, 48, h - 52);
  for (let i = 0; i < 5; i++) {
    g.strokeStyle = i === 0 ? "#fff" : "#858585";
    g.lineWidth = 2;
    g.strokeRect(14, 52 + i * 46, 20, 20);
  }
  g.fillStyle = "#252526";
  g.fillRect(48, 30, 210, h - 52);
  g.fillStyle = "#bbbbbb";
  g.font = `600 11px ${MONO}`;
  g.fillText("EXPLORER", 62, 52);
  const files = ["▾ moiz-portfolio", "   ▾ agents", "      agent.py", "      tools.py", "      memory.py", "   ▾ rag", "      ingest.py", "      retrieve.py", "   ▸ web", "   README.md", "   pyproject.toml"];
  g.font = `400 12px ${MONO}`;
  files.forEach((f, i) => {
    if (f.includes("agent.py") && !f.includes("tools")) {
      g.fillStyle = "#37373d";
      g.fillRect(48, 62 + i * 21, 210, 21);
    }
    g.fillStyle = f.endsWith(".py") ? "#7fc3ff" : "#cccccc";
    g.fillText(f, 62, 77 + i * 21);
  });
  // tabs
  g.fillStyle = "#2d2d2d";
  g.fillRect(258, 30, w - 258, 34);
  g.fillStyle = "#1e1e1e";
  g.fillRect(258, 30, 130, 34);
  g.fillStyle = "#d4d4d4";
  g.font = `400 12px ${MONO}`;
  g.fillText("agent.py", 276, 52);
  g.fillStyle = "#858585";
  g.fillText("tools.py", 410, 52);
  // code
  const L: [string, string][][] = [
    [["#c586c0", "from"], ["#d4d4d4", " llm "], ["#c586c0", "import"], ["#4ec9b0", " Client"]],
    [["#c586c0", "import"], ["#d4d4d4", " asyncio"]],
    [],
    [["#569cd6", "class"], ["#4ec9b0", " TaskAgent"], ["#d4d4d4", ":"]],
    [["#d4d4d4", "    "], ["#569cd6", "def"], ["#dcdcaa", " __init__"], ["#d4d4d4", "(self, tools):"]],
    [["#d4d4d4", "        self.tools = tools"]],
    [["#d4d4d4", "        self.memory = "], ["#4ec9b0", "Memory"], ["#d4d4d4", "()"]],
    [],
    [["#d4d4d4", "    "], ["#569cd6", "async def"], ["#dcdcaa", " run"], ["#d4d4d4", "(self, task: "], ["#4ec9b0", "str"], ["#d4d4d4", "):"]],
    [["#6a9955", "        # plan → act → reflect"]],
    [["#d4d4d4", "        plan = "], ["#c586c0", "await"], ["#d4d4d4", " llm."], ["#dcdcaa", "plan"], ["#d4d4d4", "(task)"]],
    [["#c586c0", "        for"], ["#d4d4d4", " step "], ["#c586c0", "in"], ["#d4d4d4", " plan.steps:"]],
    [["#d4d4d4", "            out = "], ["#c586c0", "await"], ["#d4d4d4", " self.tools."], ["#dcdcaa", "call"], ["#d4d4d4", "(step)"]],
    [["#d4d4d4", "            self.memory."], ["#dcdcaa", "add"], ["#d4d4d4", "(step, out)"]],
    [["#c586c0", "        return"], ["#d4d4d4", " self."], ["#dcdcaa", "summarize"], ["#d4d4d4", "()"]],
  ];
  g.font = `400 14px ${MONO}`;
  // `typed` = how many characters of the file are visible (the editor "types itself")
  let left = typed;
  let caret: [number, number] = [306, 94];
  L.forEach((line, i) => {
    if (left <= 0 && line.length) return;
    g.fillStyle = "#858585";
    g.fillText(String(i + 1).padStart(2, " "), 272, 94 + i * 22);
    let x = 306;
    line.forEach(([c, t]) => {
      if (left <= 0) return;
      const part = t.slice(0, left);
      left -= t.length;
      g.fillStyle = c;
      g.fillText(part, x, 94 + i * 22);
      x += g.measureText(part).width;
    });
    caret = [x, 94 + i * 22];
  });
  if (cursorOn) {
    g.fillStyle = "#aeafad";
    g.fillRect(caret[0] + 2, caret[1] - 13, 2, 17);
  }
  // minimap
  g.fillStyle = "#252526";
  g.fillRect(w - 90, 64, 90, h - 86);
  for (let i = 0; i < 24; i++) {
    g.fillStyle = ["#6a8fb5", "#9b6fa6", "#8a8a8a", "#6aa38f"][i % 4] + "99";
    g.fillRect(w - 80, 74 + i * 6, 12 + ((i * 37) % 52), 3);
  }
  // status bar
  g.fillStyle = "#007acc";
  g.fillRect(0, h - 22, w, 22);
  g.fillStyle = "#fff";
  g.font = `400 11px ${MONO}`;
  g.fillText("⎇ main   ⊗ 0  ⚠ 0        Ln 15, Col 38    Spaces: 4    UTF-8    Python 3.12", 12, h - 7);
}

/** Terminal window for the secondary (portrait) monitor. */
const LOG_POOL: [string, string][] = [
  ["#7fc3ff", "POST /agent/run        200  394ms"],
  ["#7fc3ff", "POST /rag/query        200  171ms"],
  ["#9aa39a", "embedding batch 32/32 ✓"],
  ["#7fc3ff", "GET  /health           200    2ms"],
  ["#e2d98b", "WARN  rerank cache miss"],
  ["#7fc3ff", "POST /meeting/notes    200  2.1s"],
  ["#9aa39a", "INFO  vector store synced"],
  ["#7fc3ff", "POST /agent/run        200  421ms"],
];

/** Terminal window for the secondary (portrait) monitor; `tick` appends log lines so it scrolls. */
export function drawTerminal(g: CanvasRenderingContext2D, w: number, h: number, cursorOn: boolean, tick = 0) {
  g.fillStyle = "#0c0f0c";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#1b1e1b";
  g.fillRect(0, 0, w, 26);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(16 + i * 18, 13, 5, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = "#8b948b";
  g.font = `500 11px ${MONO}`;
  g.fillText("zsh — uvicorn", w / 2 - 38, 17);
  const lines: [string, string][] = [
    ["#8be28b", "moiz@dev ~/portfolio $ uvicorn api:app"],
    ["#9aa39a", "INFO:  Started server on :8000"],
    ["#9aa39a", "INFO:  Application startup complete."],
    ["#7fc3ff", "POST /agent/run        200  412ms"],
    ["#7fc3ff", "POST /rag/query        200  188ms"],
    ["#7fc3ff", "GET  /health           200    2ms"],
    ["#e2d98b", "WARN  rerank cache miss"],
    ["#7fc3ff", "POST /agent/run        200  377ms"],
    ["#9aa39a", "embedding batch 64/64 ✓"],
    ["#7fc3ff", "POST /meeting/notes    200  1.9s"],
    ["#8be28b", "moiz@dev ~/portfolio $ pytest -q"],
    ["#9aa39a", ".........................  [100%]"],
    ["#8be28b", "25 passed in 3.18s"],
    ["#8be28b", "moiz@dev ~/portfolio $ "],
  ];
  // keep the prompt last; inject `tick` fresh log lines before it, show only what fits
  const prompt = lines[lines.length - 1];
  const seq = [...lines.slice(0, -1)];
  for (let i = 0; i < tick; i++) seq.push(LOG_POOL[i % LOG_POOL.length]);
  seq.push(prompt);
  const rows = Math.floor((h - 70) / 20);
  const shown = seq.slice(-rows);
  g.font = `400 12px ${MONO}`;
  shown.forEach(([c, t], i) => {
    g.fillStyle = c;
    g.fillText(t, 12, 50 + i * 20);
  });
  if (cursorOn) {
    g.fillStyle = "#8be28b";
    g.fillRect(12 + g.measureText(prompt[1]).width + 2, 50 + (shown.length - 1) * 20 - 11, 8, 14);
  }
}

/* ------------------------------------------------------------------ */
/* Posters, certificate, window view, globe                            */
/* ------------------------------------------------------------------ */

export function posterTexture(kind: "mountain" | "code" | "blueprint" | "sunset") {
  return once(`poster:${kind}`, () =>
    canvasTex(480, 640, (g, w, h) => {
      g.fillStyle = "#f3efe4";
      g.fillRect(0, 0, w, h);
      if (kind === "mountain") {
        const sky = g.createLinearGradient(0, 40, 0, 440);
        sky.addColorStop(0, "#f4c9a1");
        sky.addColorStop(1, "#f7e6cf");
        g.fillStyle = sky;
        g.fillRect(40, 40, w - 80, 420);
        g.fillStyle = "#e9805f";
        g.beginPath();
        g.arc(w / 2, 230, 62, 0, Math.PI * 2);
        g.fill();
        const peaks: [string, number[][]][] = [
          ["#6a7fa3", [[40, 460], [150, 250], [250, 360], [340, 230], [440, 460]]],
          ["#3f5578", [[40, 460], [120, 340], [210, 420], [300, 300], [440, 460]]],
          ["#233250", [[40, 460], [180, 380], [270, 440], [360, 360], [440, 460]]],
        ];
        peaks.forEach(([c, pts]) => {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(pts[0][0], pts[0][1]);
          pts.slice(1).forEach((p) => g.lineTo(p[0], p[1]));
          g.closePath();
          g.fill();
        });
        g.fillStyle = "#2b2b2b";
        g.font = `600 24px ${MONO}`;
        g.textAlign = "center";
        g.fillText("KEEP CLIMBING", w / 2, 530);
        g.font = `400 13px ${MONO}`;
        g.fillText("2026 · NORTHERN AREAS", w / 2, 556);
      } else if (kind === "code") {
        g.fillStyle = "#14161a";
        g.fillRect(40, 40, w - 80, h - 80);
        g.fillStyle = "#d0ff3e";
        g.font = `800 64px ${MONO}`;
        g.textAlign = "left";
        g.fillText("ship", 70, 190);
        g.fillText("it.", 70, 262);
        g.fillStyle = "#8b8b8b";
        g.font = `400 15px ${MONO}`;
        ["while True:", "    build()", "    test()", "    deploy()", "    learn()"].forEach((l, i) => g.fillText(l, 70, 340 + i * 26));
        g.fillStyle = "#d0ff3e";
        g.fillRect(70, 520, 90, 6);
      } else if (kind === "blueprint") {
        g.fillStyle = "#1d3a6e";
        g.fillRect(40, 40, w - 80, h - 80);
        g.strokeStyle = "rgba(255,255,255,.18)";
        g.lineWidth = 1;
        for (let x = 40; x < w - 40; x += 24) {
          g.beginPath();
          g.moveTo(x, 40);
          g.lineTo(x, h - 40);
          g.stroke();
        }
        for (let y = 40; y < h - 40; y += 24) {
          g.beginPath();
          g.moveTo(40, y);
          g.lineTo(w - 40, y);
          g.stroke();
        }
        g.strokeStyle = "#fff";
        g.lineWidth = 2;
        g.strokeRect(100, 150, 280, 160);
        g.beginPath();
        g.arc(240, 230, 50, 0, Math.PI * 2);
        g.moveTo(100, 230);
        g.lineTo(190, 230);
        g.moveTo(290, 230);
        g.lineTo(380, 230);
        g.stroke();
        g.fillStyle = "#fff";
        g.font = `600 14px ${MONO}`;
        g.fillText("NEURAL NET / v2", 100, 360);
        g.font = `400 11px ${MONO}`;
        g.fillText("scale 1:1   rev. 0.9   sheet 3/7", 100, 384);
      } else {
        const sk = g.createLinearGradient(0, 40, 0, 600);
        sk.addColorStop(0, "#2b1e5a");
        sk.addColorStop(0.55, "#c0507a");
        sk.addColorStop(1, "#f7b267");
        g.fillStyle = sk;
        g.fillRect(40, 40, w - 80, h - 80);
        g.fillStyle = "#ffe9b0";
        g.beginPath();
        g.arc(w / 2, 420, 90, Math.PI, 0);
        g.fill();
        g.fillStyle = "#1a1330";
        g.fillRect(40, 420, w - 80, 180);
      }
    })
  );
}

export function certificateTexture() {
  return once("cert", () =>
    canvasTex(480, 640, (g, w, h) => {
      g.fillStyle = "#fbf8ef";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#b99a4b";
      g.lineWidth = 6;
      g.strokeRect(24, 24, w - 48, h - 48);
      g.lineWidth = 1.5;
      g.strokeRect(38, 38, w - 76, h - 76);
      g.fillStyle = "#2a2a2a";
      g.textAlign = "center";
      g.font = `700 30px Georgia, serif`;
      g.fillText("CERTIFICATE", w / 2, 130);
      g.font = `italic 18px Georgia, serif`;
      g.fillText("of internship", w / 2, 162);
      g.font = `400 14px Georgia, serif`;
      g.fillStyle = "#555";
      g.fillText("This certifies that", w / 2, 230);
      g.font = `italic 34px Georgia, serif`;
      g.fillStyle = "#1c1c1c";
      g.fillText("Abdul Moiz", w / 2, 290);
      g.font = `400 14px Georgia, serif`;
      g.fillStyle = "#555";
      g.fillText("completed the Full-Stack Development", w / 2, 340);
      g.fillText("& AI Automation internship at", w / 2, 362);
      g.font = `700 22px Georgia, serif`;
      g.fillStyle = "#1c1c1c";
      g.fillText("Euroshub", w / 2, 408);
      g.fillStyle = "#b99a4b";
      g.beginPath();
      g.arc(w / 2, 500, 36, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#fbf8ef";
      g.font = `700 26px Georgia, serif`;
      g.fillText("★", w / 2, 510);
      g.strokeStyle = "#555";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(80, 560);
      g.lineTo(190, 560);
      g.moveTo(290, 560);
      g.lineTo(400, 560);
      g.stroke();
    })
  );
}

/** What you see outside: sky, hills, skyline. Night variant has lit windows + stars. */
export function viewTexture(night: boolean) {
  return once(`view:${night}`, () =>
    canvasTex(1024, 768, (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h);
      if (night) {
        sky.addColorStop(0, "#050a1c");
        sky.addColorStop(0.7, "#14264d");
        sky.addColorStop(1, "#2a3b66");
      } else {
        sky.addColorStop(0, "#7fb6ee");
        sky.addColorStop(0.6, "#bfe0f7");
        sky.addColorStop(1, "#eaf3f3");
      }
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      const r = mulberry32(night ? 4 : 2);
      if (night) {
        for (let i = 0; i < 140; i++) {
          g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
          g.fillRect(r() * w, r() * h * 0.6, 1.5, 1.5);
        }
        g.fillStyle = "#f4f1d8";
        g.beginPath();
        g.arc(780, 150, 40, 0, Math.PI * 2);
        g.fill();
      } else {
        const sun = g.createRadialGradient(760, 130, 10, 760, 130, 260);
        sun.addColorStop(0, "rgba(255,250,220,.95)");
        sun.addColorStop(1, "rgba(255,250,220,0)");
        g.fillStyle = sun;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
          g.fillStyle = "rgba(255,255,255,.75)";
          const cx = r() * w,
            cy = 90 + r() * 200;
          for (let k = 0; k < 5; k++) {
            g.beginPath();
            g.ellipse(cx + k * 34, cy + (k % 2) * 6, 46, 22, 0, 0, Math.PI * 2);
            g.fill();
          }
        }
      }
      // hills
      g.fillStyle = night ? "#0f1c2f" : "#7fa88a";
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, 520 + Math.sin(x * 0.006) * 40 + Math.sin(x * 0.02) * 10);
      g.lineTo(w, h);
      g.fill();
      // skyline
      for (let i = 0; i < 26; i++) {
        const bw = 26 + r() * 50,
          bh = 80 + r() * 190,
          x = i * 40 + r() * 10;
        g.fillStyle = night ? "#0a1222" : `hsl(210,12%,${58 + r() * 14}%)`;
        g.fillRect(x, 600 - bh, bw, bh + 200);
        for (let wy = 600 - bh + 8; wy < 640; wy += 14)
          for (let wx = x + 5; wx < x + bw - 6; wx += 11) {
            if (night) {
              if (r() > 0.55) {
                g.fillStyle = r() > 0.5 ? "#ffd98a" : "#9fd0ff";
                g.fillRect(wx, wy, 5, 7);
              }
            } else {
              g.fillStyle = "rgba(255,255,255,.35)";
              g.fillRect(wx, wy, 5, 7);
            }
          }
      }
      // trees
      for (let i = 0; i < 20; i++) {
        g.fillStyle = night ? "#07140f" : `hsl(${110 + r() * 20},35%,${28 + r() * 10}%)`;
        g.beginPath();
        g.arc(i * 55 + r() * 20, 700 + r() * 20, 40 + r() * 20, 0, Math.PI * 2);
        g.fill();
      }
    })
  );
}

/** Soft parallelogram of sunlight thrown on the floor through the window (additive). */
export function sunPatchTexture() {
  return once("sunpatch", () =>
    canvasTex(
      256,
      256,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, "rgba(255,244,214,.85)");
        gr.addColorStop(1, "rgba(255,244,214,.15)");
        g.fillStyle = gr;
        g.filter = "blur(3px)";
        // 2×2 panes with muntins left dark
        const pane = (x: number, y: number) => g.fillRect(x, y, 108, 108);
        pane(14, 14);
        pane(134, 14);
        pane(14, 134);
        pane(134, 134);
      },
      {}
    )
  );
}

export function globeTexture() {
  return once("globe", () =>
    canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = "#2c6fa8";
      g.fillRect(0, 0, w, h);
      const r = mulberry32(21);
      g.fillStyle = "#6aa05a";
      for (let i = 0; i < 16; i++) {
        const cx = r() * w,
          cy = 40 + r() * (h - 80);
        g.beginPath();
        g.ellipse(cx, cy, 20 + r() * 50, 12 + r() * 26, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#f4f6f8";
      g.fillRect(0, 0, w, 14);
      g.fillRect(0, h - 14, w, 14);
    })
  );
}

export function labelTexture(text: string, fg: string, bg: string, w = 256, h = 96, font = "800 46px sans-serif") {
  return once(`label:${text}:${fg}:${bg}`, () =>
    canvasTex(w, h, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = fg;
      g.lineWidth = 6;
      g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = fg;
      g.font = font;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, w / 2, h / 2 + 3);
    })
  );
}

/* ------------------------------------------------------------------ */
/* Multilingual decoration (fonts are awaited before the scene mounts) */
/* ------------------------------------------------------------------ */

/** "Hello" in twelve languages on a cream poster. */
export function helloPoster() {
  return once("hello", () =>
    canvasTex(480, 640, (g, w, h) => {
      g.fillStyle = "#f4efe3";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#1f2a44";
      g.fillRect(0, 0, w, 78);
      g.fillStyle = "#d0ff3e";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = font("latin", 34);
      g.fillText("HELLO, WORLD", w / 2, 40);
      const cols = 2;
      HELLO.forEach(([word, lang, f], i) => {
        const col = i % cols,
          row = Math.floor(i / cols);
        const cx = w * (0.27 + col * 0.46),
          cy = 128 + row * 80;
        g.fillStyle = ["#d4533b", "#1f2a44", "#2f6b52", "#b8892e", "#6a4a7a", "#2d6a76"][row % 6];
        g.direction = f === "urdu" || f === "arabic" ? "rtl" : "ltr";
        const size = word.length > 8 ? 25 : 31;
        g.font = font(f, f === "urdu" ? size - 4 : size);
        g.fillText(word, cx, cy, 200);
        g.direction = "ltr";
        g.fillStyle = "#6b6657";
        g.font = font(f === "urdu" || f === "arabic" || f === "hindi" || f === "sc" || f === "jp" || f === "kr" ? f : "latin", 14);
        g.fillText(lang, cx, cy + 30, 200);
      });
    })
  );
}

/** Urdu proverb banner: "Hard work has greatness". */
export function urduBanner() {
  return once("urdu", () =>
    canvasTex(760, 240, (g, w, h) => {
      g.fillStyle = "#14231f";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#c9a54b";
      g.lineWidth = 5;
      g.strokeRect(14, 14, w - 28, h - 28);
      g.lineWidth = 1.5;
      g.strokeRect(26, 26, w - 52, h - 52);
      g.fillStyle = "#f1e7c9";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.direction = "rtl";
      g.font = font("urdu", 62);
      g.fillText(URDU_QUOTE, w / 2, h / 2 + 8, w - 120);
      g.direction = "ltr";
    })
  );
}

/** Gold Arabic calligraphy on black: "ما شاء الله". */
export function arabicFrame() {
  return once("arabic", () =>
    canvasTex(480, 620, (g, w, h) => {
      g.fillStyle = "#0e0e10";
      g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, "#f3d98a");
      gr.addColorStop(0.5, "#c9a54b");
      gr.addColorStop(1, "#f3d98a");
      g.strokeStyle = gr;
      g.lineWidth = 4;
      g.strokeRect(24, 24, w - 48, h - 48);
      // corner arabesques
      [[44, 44], [w - 44, 44], [44, h - 44], [w - 44, h - 44]].forEach(([x, y]) => {
        g.beginPath();
        g.arc(x, y, 14, 0, Math.PI * 2);
        g.stroke();
      });
      g.fillStyle = gr;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.direction = "rtl";
      g.font = font("arabic", 104);
      g.fillText("ما شاء", w / 2, h / 2 - 70, w - 90);
      g.fillText("الله", w / 2, h / 2 + 70, w - 90);
      g.direction = "ltr";
      void ARABIC_PHRASE;
    })
  );
}

/** Japanese proverb in vertical brush-style type: "Fall seven times, stand up eight". */
export function japaneseFrame() {
  return once("jp", () =>
    canvasTex(360, 520, (g, w, h) => {
      g.fillStyle = "#f2ead7";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#c8352b";
      g.beginPath();
      g.arc(w / 2, 90, 36, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#1a1a1a";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = font("jp", 54);
      [...JP_PROVERB].forEach((ch, i) => g.fillText(ch, w / 2, 170 + i * 56));
      g.font = font("jp", 15);
      g.fillStyle = "#6b6657";
      g.fillText("七転び八起き", w / 2, h - 28);
    })
  );
}

/** Chinese hanging scroll: "加油" (keep going). */
export function chineseScroll() {
  return once("cn", () =>
    canvasTex(300, 520, (g, w, h) => {
      g.fillStyle = "#b3291f";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#e8c15a";
      g.lineWidth = 4;
      g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = "#f5dc8d";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = font("sc", 130);
      [...CN_PHRASE].forEach((ch, i) => g.fillText(ch, w / 2, 170 + i * 150));
    })
  );
}

/** Welcome mat: Urdu · English · Chinese. */
export function doormatTexture() {
  return once("doormat", () =>
    canvasTex(512, 320, (g, w, h) => {
      g.fillStyle = "#6a5440";
      g.fillRect(0, 0, w, h);
      const r = mulberry32(31);
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 220 : 0},${r() > 0.5 ? 180 : 0},${0.05 + r() * 0.08})`;
        g.fillRect(r() * w, r() * h, 2, 1 + r() * 6);
      }
      g.strokeStyle = "#f1e7c9";
      g.lineWidth = 6;
      g.strokeRect(16, 16, w - 32, h - 32);
      g.fillStyle = "#f1e7c9";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.direction = "rtl";
      g.font = font("urdu", 50);
      g.fillText(WELCOME.urdu, w / 2, 100, w - 100);
      g.direction = "ltr";
      g.font = font("latin", 54);
      g.fillText(WELCOME.en, w / 2, 190, w - 100);
      g.font = font("sc", 46);
      g.fillText(WELCOME.cn, w / 2, 264, w - 100);
    })
  );
}

/** Sticky note with one greeting. */
export function stickyTexture(text: string, fontKey: string, bg: string) {
  return once(`sticky:${text}:${bg}`, () =>
    canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(0,0,0,.08)";
      g.fillRect(0, h - 14, w, 14);
      g.fillStyle = "#2a2a2a";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.direction = fontKey === "urdu" || fontKey === "arabic" ? "rtl" : "ltr";
      g.font = font(fontKey, text.length > 6 ? 24 : 34);
      g.fillText(text, w / 2, h / 2 - 4, w - 14);
    })
  );
}

export function clockFace() {
  return once("clock", () =>
    canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#f6f2e7";
      g.beginPath();
      g.arc(w / 2, h / 2, 124, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#1b1b1b";
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2,
          big = i % 5 === 0;
        g.lineWidth = big ? 5 : 1.5;
        g.beginPath();
        g.moveTo(w / 2 + Math.sin(a) * (big ? 100 : 108), h / 2 - Math.cos(a) * (big ? 100 : 108));
        g.lineTo(w / 2 + Math.sin(a) * 118, h / 2 - Math.cos(a) * 118);
        g.stroke();
      }
    })
  );
}
