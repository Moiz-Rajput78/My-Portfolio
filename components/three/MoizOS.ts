/**
 * "Moiz OS" — a tiny operating system drawn on a 2D canvas and used as the
 * 3D monitor's screen texture. It boots, shows a desktop with apps, runs a
 * live AI Automation Studio, has a terminal that accepts typed commands,
 * and reacts to clicks (routed from the 3D raycast UV coordinates).
 */
import * as THREE from "three";
import { PROFILE, PROJECTS, SKILL_GROUPS, TIMELINE } from "../data";
import { TECH_ICONS } from "../techIcons";

export type OSApp = "studio" | "about" | "projects" | "skills" | "experience" | "contact" | "terminal";
export type Power = "off" | "booting" | "on";

type Region = { x: number; y: number; w: number; h: number; action: () => void };

const W = 1600;
const H = 900;
const TASKBAR = 64;
const FONT = "Parkinsans, 'Segoe UI', system-ui, sans-serif";
const MONO = "'Geist Mono', Consolas, monospace";
const COL = {
  bg: "#121213",
  panel: "#1b1b1d",
  panel2: "#161618",
  line: "#2e2e32",
  text: "#e2e8f0",
  muted: "#94a3b8",
  dim: "#64748b",
  cyan: "#6e8eef",
  blue: "#c3a3f5",
  violet: "#f28cb1",
  green: "#34d399",
  amber: "#fbbf24",
  rose: "#fb7185",
};

const APPS: { id: OSApp; label: string; icon: string; color: string }[] = [
  { id: "studio", label: "AI Studio", icon: "🤖", color: COL.cyan },
  { id: "about", label: "About Me", icon: "👤", color: COL.blue },
  { id: "projects", label: "Projects", icon: "🚀", color: COL.violet },
  { id: "skills", label: "Skills", icon: "🧠", color: COL.green },
  { id: "experience", label: "Experience", icon: "💼", color: COL.amber },
  { id: "contact", label: "Contact", icon: "✉️", color: COL.rose },
  { id: "terminal", label: "Terminal", icon: "⌨️", color: COL.muted },
];

const TITLES: Record<OSApp, string> = {
  studio: "AI Automation Studio — live",
  about: "About Me",
  projects: "Projects",
  skills: "Skills & Stack",
  experience: "Experience & Education",
  contact: "Contact",
  terminal: "Terminal — moiz@ai-studio",
};

const CODE: [string, string][][] = [
  [["from ", COL.violet], ["automation ", COL.text], ["import ", COL.violet], ["Agent, workflow", COL.text]],
  [],
  [["@workflow", COL.cyan], ["(trigger=", COL.text], ['"new_ticket"', COL.green], [")", COL.text]],
  [["def ", COL.violet], ["handle", COL.amber], ["(ticket):", COL.text]],
  [["    intent = Agent.classify(ticket.message)", COL.text]],
  [["    reply = Agent.draft_reply(ticket, context=docs)", COL.text]],
  [["    ", COL.text], ["return ", COL.violet], ["crm.update(ticket, intent, reply)", COL.text]],
];
const CODE_LEN = CODE.reduce((n, l) => n + l.reduce((m, s) => m + s[0].length, 0) + 1, 0);

const CHAT = [
  { user: true, text: "Create a task for the design team" },
  { user: false, text: "Done ✓ Task assigned and added to the board." },
  { user: true, text: "Summarize today's meeting" },
  { user: false, text: "Summary, action items & decisions ready." },
];

const LOGS: [string, string, string][] = [
  ["[agent]", "rag.retrieve", "→ top-k chunks"],
  ["[agent]", "llm.generate", "→ answer + citations"],
  ["[flow ]", "ticket.classified", "→ billing"],
  ["[web  ]", "deploy", "→ vercel ✓"],
  ["[flow ]", "workflow.completed", "✓"],
  ["[agent]", "task.assign", "→ design team"],
  ["[flow ]", "email.drafted", "→ awaiting review"],
  ["[web  ]", "api.health", "→ 200 OK"],
  ["[agent]", "meeting.summarize", "→ 6 action items"],
];

const BOOT_LINES = [
  "MOIZ BIOS v2026.1 — AORUS edition",
  "CPU ............ AI Automation Core @ 5.2 GHz   OK",
  "RAM ............ Full-Stack 32 GB               OK",
  "GPU ............ Three.js / WebGL renderer      OK",
  "NET ............ github.com/Moiz-Rajput78       OK",
  "Booting Moiz OS …",
];

const TERMINAL_HELP = [
  "Available commands:",
  "  about        who I am",
  "  skills       my tech stack",
  "  projects     list projects   ·  open <1-8>  open one",
  "  experience   work & education",
  "  contact      how to reach me",
  "  github | linkedin | email",
  "  clear        clear the screen   ·  exit   leave the computer",
];

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export class MoizOS {
  readonly canvas: HTMLCanvasElement;
  readonly texture: THREE.CanvasTexture;
  private ctx: CanvasRenderingContext2D;
  power: Power = "on";
  app: OSApp | null = "studio";
  interactive = false;
  private bootStart = 0;
  private regions: Region[] = [];
  private pointerPos: { x: number; y: number } | null = null;
  private lastDraw = -1;
  private photo: HTMLImageElement | null = null;
  private term = { lines: ["Moiz OS terminal — type `help` and press Enter."], input: "" };
  private logos = TECH_ICONS.slice(0, 12).map((i) => ({ ...i, p: new Path2D(i.path) }));
  /** Called when an app wants to leave the computer and scroll to a page section. */
  onNavigate?: (sectionId: string) => void;
  /** Called when the terminal `exit` command runs. */
  onExit?: () => void;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext("2d")!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.texture.flipY = true; // the model's screen UVs expect a vertically flipped image
    const img = new Image();
    img.src = PROFILE.photo;
    img.onload = () => (this.photo = img);
  }

  /* ------------------------------ control ------------------------------ */

  setPower(on: boolean, now: number) {
    if (on && this.power === "off") {
      this.power = "booting";
      this.bootStart = now;
      this.app = "studio";
    } else if (!on) {
      this.power = "off";
    }
    this.lastDraw = -1;
  }

  open(app: OSApp | null) {
    this.app = app;
    this.lastDraw = -1;
  }

  /** Pointer in canvas pixels. Returns true if something clickable is under it. */
  pointer(x: number, y: number, type: "move" | "click"): boolean {
    this.pointerPos = { x, y };
    if (this.power !== "on") return false;
    for (let i = this.regions.length - 1; i >= 0; i--) {
      const r = this.regions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        if (type === "click") {
          r.action();
          this.lastDraw = -1;
        }
        return true;
      }
    }
    return false;
  }

  pointerLeave() {
    this.pointerPos = null;
  }

  /** Keyboard input (only while the user is "using" the computer). */
  key(e: KeyboardEvent): boolean {
    if (this.power !== "on") return false;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") {
      if (this.app !== "terminal") this.open("terminal");
      if (e.key === "Enter") this.run(this.term.input);
      else if (e.key === "Backspace") this.term.input = this.term.input.slice(0, -1);
      else if (this.term.input.length < 60) this.term.input += e.key;
      this.lastDraw = -1;
      return true;
    }
    return false;
  }

  runCommand(cmd: string) {
    if (this.app !== "terminal") this.open("terminal");
    this.run(cmd);
  }

  private run(raw: string) {
    const cmd = raw.trim();
    const out = (...l: string[]) => this.term.lines.push(...l);
    out(`moiz@ai-studio:~$ ${cmd}`);
    this.term.input = "";
    const [name, arg] = cmd.toLowerCase().split(/\s+/);
    switch (name) {
      case "":
        break;
      case "help":
        out(...TERMINAL_HELP);
        break;
      case "about":
      case "whoami":
        out(`${PROFILE.name} — ${PROFILE.title}`, PROFILE.tagline, `Based in ${PROFILE.location} · working at a software house (AI automation, web dev, customer support).`);
        break;
      case "skills":
        SKILL_GROUPS.forEach((g) => out(`${g.title.padEnd(18)} ${g.items.map((i) => i.name).join(", ")}`));
        break;
      case "projects":
        PROJECTS.forEach((p, i) => out(`  ${i + 1}. ${p.title}  [${p.linkType}]`));
        out("Type `open <number>` to open one.");
        break;
      case "open": {
        const n = Number(arg);
        const p = PROJECTS[n - 1];
        if (p) {
          out(`Opening ${p.title} → ${p.href}`);
          window.open(p.href, "_blank", "noopener");
        } else out("Usage: open <1-8>");
        break;
      }
      case "experience":
        TIMELINE.forEach((t) => out(`  ${t.date.padEnd(16)} ${t.title} — ${t.place}`));
        break;
      case "contact":
        out(`email     ${PROFILE.email}`, `github    ${PROFILE.github}`, `linkedin  ${PROFILE.linkedin}`);
        break;
      case "github":
        out("Opening GitHub…");
        window.open(PROFILE.github, "_blank", "noopener");
        break;
      case "linkedin":
        out("Opening LinkedIn…");
        window.open(PROFILE.linkedin, "_blank", "noopener");
        break;
      case "email":
        out(`Opening mail to ${PROFILE.email}…`);
        window.location.href = `mailto:${PROFILE.email}`;
        break;
      case "date":
        out(new Date().toString());
        break;
      case "sudo":
        out("Permission granted: hire-moiz.exe started 🚀 — see the Contact section.");
        break;
      case "clear":
        this.term.lines = [];
        break;
      case "exit":
        out("Bye 👋");
        this.onExit?.();
        break;
      default:
        out(`command not found: ${name} — type \`help\``);
    }
    this.term.lines = this.term.lines.slice(-200);
  }

  /* ------------------------------ drawing ------------------------------ */

  /** Redraws at ~30 fps (or immediately after input). Returns true if the texture changed. */
  update(now: number): boolean {
    if (this.lastDraw >= 0 && now - this.lastDraw < 1 / 30) return false;
    this.lastDraw = now;
    this.regions = [];
    const ctx = this.ctx;
    ctx.save();
    if (this.power === "off") this.drawOff();
    else if (this.power === "booting") {
      const t = now - this.bootStart;
      if (t > 3.2) this.power = "on";
      this.drawBoot(t);
    }
    if (this.power === "on") this.drawDesktop(now);
    ctx.restore();
    this.texture.needsUpdate = true;
    return true;
  }

  private drawOff() {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#07080d");
    g.addColorStop(0.5, "#030305");
    g.addColorStop(1, "#0a0b12");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // glass reflection
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    ctx.beginPath();
    ctx.moveTo(W * 0.55, 0);
    ctx.lineTo(W * 0.8, 0);
    ctx.lineTo(W * 0.45, H);
    ctx.lineTo(W * 0.2, H);
    ctx.fill();
    ctx.fillStyle = "rgba(148,163,184,0.35)";
    ctx.font = `500 26px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillText("⏻  No signal — click the PC to power on", W / 2, H / 2);
    ctx.textAlign = "left";
  }

  private drawBoot(t: number) {
    const ctx = this.ctx;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    if (t < 1.5) {
      ctx.font = `500 28px ${MONO}`;
      const shown = Math.floor(t / 0.22);
      BOOT_LINES.slice(0, shown).forEach((l, i) => {
        ctx.fillStyle = i === 0 ? COL.cyan : l.endsWith("OK") ? COL.text : COL.muted;
        ctx.fillText(l, 80, 120 + i * 52);
        if (l.endsWith("OK")) {
          ctx.fillStyle = COL.green;
          ctx.fillText("OK", 80 + ctx.measureText(l.slice(0, -2)).width, 120 + i * 52);
        }
      });
      return;
    }
    const p = Math.min(1, (t - 1.5) / 1.6);
    ctx.textAlign = "center";
    ctx.font = `800 120px ${FONT}`;
    const g = ctx.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0);
    g.addColorStop(0, COL.cyan);
    g.addColorStop(0.5, COL.blue);
    g.addColorStop(1, COL.violet);
    ctx.fillStyle = g;
    ctx.globalAlpha = Math.min(1, (t - 1.5) * 3);
    ctx.fillText("<Moiz/>", W / 2, H / 2 - 10);
    ctx.font = `500 28px ${MONO}`;
    ctx.fillStyle = COL.muted;
    ctx.fillText("Moiz OS · AI Automation & Full-Stack", W / 2, H / 2 + 60);
    ctx.globalAlpha = 1;
    roundRect(ctx, W / 2 - 220, H / 2 + 110, 440, 10, 5);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    roundRect(ctx, W / 2 - 220, H / 2 + 110, 440 * p, 10, 5);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.textAlign = "left";
  }

  private hovering(x: number, y: number, w: number, h: number) {
    const p = this.pointerPos;
    return !!p && this.interactive && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
  }

  private button(x: number, y: number, w: number, h: number, label: string, color: string, action: () => void, filled = false) {
    const ctx = this.ctx;
    const hov = this.hovering(x, y, w, h);
    roundRect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = filled ? color : hov ? `${color}33` : `${color}1a`;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = hov ? color : `${color}88`;
    ctx.stroke();
    ctx.fillStyle = filled ? "#04111a" : COL.text;
    ctx.font = `600 22px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    this.regions.push({ x, y, w, h, action });
  }

  private drawDesktop(now: number) {
    const ctx = this.ctx;
    // wallpaper
    const g = ctx.createRadialGradient(W * 0.75, H * 0.1, 50, W * 0.6, H * 0.5, W);
    g.addColorStop(0, "#26222e");
    g.addColorStop(0.45, "#161618");
    g.addColorStop(1, COL.bg);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(120,150,255,0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.font = `800 150px ${FONT}`;
    ctx.fillStyle = "rgba(168,85,247,0.08)";
    ctx.textAlign = "center";
    ctx.fillText("<Moiz/>", W * 0.58, H * 0.55);
    ctx.textAlign = "left";

    // desktop icons
    APPS.forEach((a, i) => {
      const x = 28;
      const y = 26 + i * 112;
      const hov = this.hovering(x, y, 120, 104);
      if (hov || this.app === a.id) {
        roundRect(ctx, x, y, 120, 104, 16);
        ctx.fillStyle = hov ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.05)";
        ctx.fill();
      }
      roundRect(ctx, x + 30, y + 8, 60, 60, 16);
      ctx.fillStyle = `${a.color}26`;
      ctx.fill();
      ctx.strokeStyle = `${a.color}99`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `34px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff"; // emoji inherit the fill alpha
      ctx.fillText(a.icon, x + 60, y + 50);
      ctx.font = `600 18px ${FONT}`;
      ctx.fillStyle = COL.text;
      ctx.fillText(a.label, x + 60, y + 94);
      ctx.textAlign = "left";
      this.regions.push({ x, y, w: 120, h: 104, action: () => this.open(a.id) });
    });

    if (this.app) this.drawWindow(this.app, now);
    this.drawTaskbar(now);
  }

  private drawTaskbar(now: number) {
    const ctx = this.ctx;
    const y = H - TASKBAR;
    ctx.fillStyle = "rgba(20,20,22,0.94)";
    ctx.fillRect(0, y, W, TASKBAR);
    ctx.fillStyle = COL.line;
    ctx.fillRect(0, y, W, 2);
    // start
    const g = ctx.createLinearGradient(20, 0, 200, 0);
    g.addColorStop(0, COL.cyan);
    g.addColorStop(1, COL.violet);
    ctx.fillStyle = g;
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText("◆ Moiz OS", 24, y + 42);
    // app buttons
    APPS.forEach((a, i) => {
      const x = 230 + i * 66;
      const on = this.app === a.id;
      const hov = this.hovering(x, y + 8, 56, 48);
      if (on || hov) {
        roundRect(ctx, x, y + 8, 56, 48, 10);
        ctx.fillStyle = on ? "rgba(34,211,238,0.18)" : "rgba(255,255,255,0.08)";
        ctx.fill();
      }
      ctx.font = `28px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = COL.text;
      ctx.fillText(a.icon, x + 28, y + 43);
      if (on) {
        ctx.fillStyle = COL.cyan;
        ctx.fillRect(x + 18, y + 54, 20, 4);
      }
      ctx.textAlign = "left";
      this.regions.push({ x, y: y + 8, w: 56, h: 48, action: () => this.open(this.app === a.id ? null : a.id) });
    });
    // tray
    const d = new Date();
    ctx.textAlign = "right";
    ctx.fillStyle = COL.text;
    ctx.font = `600 24px ${MONO}`;
    ctx.fillText(d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), W - 24, y + 30);
    ctx.font = `500 16px ${MONO}`;
    ctx.fillStyle = COL.muted;
    ctx.fillText(d.toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" }), W - 24, y + 52);
    ctx.fillStyle = COL.green;
    ctx.font = `600 18px ${MONO}`;
    const blink = Math.sin(now * 3) > 0 ? "●" : "○";
    ctx.fillText(`${blink} agents online`, W - 190, y + 40);
    ctx.textAlign = "left";
  }

  private drawWindow(app: OSApp, now: number) {
    const ctx = this.ctx;
    const x = 176;
    const y = 22;
    const w = W - x - 22;
    const h = H - TASKBAR - y - 18;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 40;
    roundRect(ctx, x, y, w, h, 18);
    ctx.fillStyle = "rgba(22,22,24,0.97)";
    ctx.fill();
    ctx.restore();
    roundRect(ctx, x, y, w, h, 18);
    ctx.strokeStyle = COL.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    // title bar
    ctx.fillStyle = "#1f1f22";
    roundRect(ctx, x, y, w, 52, 18);
    ctx.fill();
    ctx.fillRect(x, y + 34, w, 18);
    [COL.rose, COL.amber, COL.green].forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(x + 28 + i * 28, y + 26, 9, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });
    this.regions.push({ x: x + 14, y: y + 12, w: 30, h: 30, action: () => this.open(null) });
    ctx.fillStyle = COL.text;
    ctx.font = `600 22px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(TITLES[app], x + w / 2, y + 34);
    ctx.textAlign = "left";
    // close ×
    const cx = x + w - 52;
    const hov = this.hovering(cx, y + 6, 40, 40);
    roundRect(ctx, cx, y + 6, 40, 40, 10);
    ctx.fillStyle = hov ? "rgba(251,113,133,0.85)" : "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.fillStyle = COL.text;
    ctx.font = `500 28px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("×", cx + 20, y + 36);
    ctx.textAlign = "left";
    this.regions.push({ x: cx, y: y + 6, w: 40, h: 40, action: () => this.open(null) });

    const c = { x: x + 28, y: y + 76, w: w - 56, h: h - 100 };
    ctx.save();
    ctx.beginPath();
    ctx.rect(c.x - 4, c.y - 4, c.w + 8, c.h + 8);
    ctx.clip();
    switch (app) {
      case "studio":
        this.drawStudio(c, now);
        break;
      case "about":
        this.drawAbout(c);
        break;
      case "projects":
        this.drawProjects(c);
        break;
      case "skills":
        this.drawSkills(c);
        break;
      case "experience":
        this.drawExperience(c);
        break;
      case "contact":
        this.drawContact(c);
        break;
      case "terminal":
        this.drawTerminal(c, now);
        break;
    }
    ctx.restore();
  }

  private card(x: number, y: number, w: number, h: number, title?: string) {
    const ctx = this.ctx;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = COL.panel;
    ctx.fill();
    ctx.strokeStyle = COL.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (title) {
      ctx.fillStyle = COL.cyan;
      ctx.font = `700 17px ${MONO}`;
      ctx.fillText(title.split("").join(String.fromCharCode(8202)), x + 20, y + 34);
    }
  }

  /* -------------------------------- apps -------------------------------- */

  private drawStudio(c: { x: number; y: number; w: number; h: number }, t: number) {
    const ctx = this.ctx;
    const colW = c.w * 0.56;
    const rx = c.x + colW + 20;
    const rw = c.w - colW - 20;

    // workflow
    this.card(c.x, c.y, colW, 250, "WORKFLOW · SUPPORT AUTOMATION");
    const nodes = [
      ["⚡", "Trigger", COL.cyan],
      ["🧠", "AI Agent", COL.violet],
      ["🛠", "Tools/API", COL.blue],
      ["✓", "Action", COL.green],
    ];
    const nw = (colW - 40 - 3 * 34) / 4;
    const active = Math.floor(t * 1.2) % 4;
    nodes.forEach(([icon, label, col], i) => {
      const nx = c.x + 20 + i * (nw + 34);
      const ny = c.y + 56;
      roundRect(ctx, nx, ny, nw, 120, 16);
      ctx.fillStyle = i === active ? `${col}30` : COL.panel2;
      ctx.fill();
      ctx.lineWidth = i === active ? 4 : 2.5;
      ctx.strokeStyle = col;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.font = `38px "Segoe UI Emoji", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(icon, nx + nw / 2, ny + 58);
      ctx.font = `700 20px ${FONT}`;
      ctx.fillText(label, nx + nw / 2, ny + 98);
      ctx.textAlign = "left";
      if (i < 3) {
        const ax = nx + nw + 4;
        ctx.strokeStyle = "#c3a3f580";
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ax, ny + 60);
        ctx.lineTo(ax + 26, ny + 60);
        ctx.stroke();
        ctx.setLineDash([]);
        if (i === active) {
          const p = (t * 1.2) % 1;
          ctx.beginPath();
          ctx.arc(ax + p * 26, ny + 60, 6, 0, Math.PI * 2);
          ctx.fillStyle = "#fff";
          ctx.fill();
        }
      }
    });
    const runs = 1200 + Math.floor(t * 0.7);
    [
      ["RUNS TODAY", String(runs), COL.cyan],
      ["AI AGENTS", "Active", COL.violet],
      ["SUPPORT", "Resolved", COL.green],
    ].forEach(([k, v, col], i) => {
      const sx = c.x + 20 + i * ((colW - 40) / 3);
      ctx.font = `600 14px ${MONO}`;
      ctx.fillStyle = COL.muted;
      ctx.fillText(k, sx, c.y + 208);
      ctx.font = `800 26px ${FONT}`;
      ctx.fillStyle = col;
      ctx.fillText(v, sx, c.y + 238);
    });

    // code editor (types itself)
    const cy = c.y + 270;
    this.card(c.x, cy, colW, c.h - 270, "agent.py");
    let budget = Math.floor((t * 26) % (CODE_LEN + 90));
    ctx.font = `20px ${MONO}`;
    CODE.forEach((line, li) => {
      let lx = c.x + 24;
      const ly = cy + 76 + li * 34;
      for (const [txt, col] of line) {
        if (budget <= 0) break;
        const part = txt.slice(0, budget);
        budget -= part.length;
        ctx.fillStyle = col;
        ctx.fillText(part, lx, ly);
        lx += ctx.measureText(part).width;
      }
      if (budget > 0) budget -= 1;
      else if (budget === 0 && Math.sin(t * 8) > 0) {
        ctx.fillStyle = COL.cyan;
        ctx.fillRect(lx + 2, ly - 18, 10, 22);
        budget = -1;
      }
    });

    // AI assistant chat
    this.card(rx, c.y, rw, 300, "AI ASSISTANT");
    const phase = t % 13;
    const shown = Math.min(4, Math.floor(phase / 2.4) + 1);
    let by = c.y + 58;
    ctx.font = `19px ${FONT}`;
    CHAT.slice(0, shown).forEach((m) => {
      const tw = Math.min(rw - 80, ctx.measureText(m.text).width + 36);
      const bx = m.user ? rx + rw - 20 - tw : rx + 20;
      roundRect(ctx, bx, by, tw, 46, 20);
      ctx.fillStyle = m.user ? "#1d4ed8" : "#3b0764";
      ctx.fill();
      if (!m.user) {
        ctx.strokeStyle = COL.violet;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = "#fff";
      ctx.fillText(m.text, bx + 18, by + 30, tw - 30);
      by += 58;
    });
    if (shown < 4 && !CHAT[shown].user) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(rx + 40 + i * 18, by + 20 - Math.max(0, Math.sin(t * 8 - i)) * 6, 5, 0, Math.PI * 2);
        ctx.fillStyle = COL.violet;
        ctx.fill();
      }
    }

    // run log + chart
    const ly = c.y + 320;
    this.card(rx, ly, rw, c.h - 320, "RUN LOG");
    const start = Math.floor(t / 1.3);
    ctx.font = `17px ${MONO}`;
    for (let i = 0; i < 6; i++) {
      const [tag, ev, res] = LOGS[(start + i) % LOGS.length];
      const yy = ly + 70 + i * 30;
      ctx.fillStyle = COL.dim;
      ctx.fillText(tag, rx + 20, yy);
      ctx.fillStyle = i % 2 ? COL.violet : COL.cyan;
      ctx.fillText(ev, rx + 100, yy);
      ctx.fillStyle = COL.text;
      ctx.fillText(res, rx + 110 + ctx.measureText(ev).width, yy);
    }
    const bars = 10;
    const bw = (rw - 40 - (bars - 1) * 8) / bars;
    const baseY = ly + c.h - 320 - 20;
    for (let i = 0; i < bars; i++) {
      const hgt = 30 + 70 * Math.abs(Math.sin(t * 0.9 + i * 0.7));
      const gr = ctx.createLinearGradient(0, baseY - hgt, 0, baseY);
      gr.addColorStop(0, COL.cyan);
      gr.addColorStop(1, COL.blue);
      ctx.fillStyle = gr;
      roundRect(ctx, rx + 20 + i * (bw + 8), baseY - hgt, bw, hgt, 5);
      ctx.fill();
    }
  }

  private drawAbout(c: { x: number; y: number; w: number; h: number }) {
    const ctx = this.ctx;
    const r = 120;
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x + r + 10, c.y + r + 10, r, 0, Math.PI * 2);
    ctx.clip();
    if (this.photo) {
      const s = Math.max((r * 2) / this.photo.width, (r * 2) / this.photo.height);
      ctx.drawImage(this.photo, c.x + 10 + r - (this.photo.width * s) / 2, c.y + 10, this.photo.width * s, this.photo.height * s);
    } else {
      ctx.fillStyle = COL.panel;
      ctx.fill();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(c.x + r + 10, c.y + r + 10, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = COL.cyan;
    ctx.lineWidth = 5;
    ctx.stroke();

    const tx = c.x + 2 * r + 60;
    ctx.fillStyle = COL.text;
    ctx.font = `800 56px ${FONT}`;
    ctx.fillText(PROFILE.name, tx, c.y + 70);
    ctx.fillStyle = COL.cyan;
    ctx.font = `600 24px ${MONO}`;
    ctx.fillText(PROFILE.title.toUpperCase(), tx, c.y + 112);
    ctx.fillStyle = COL.muted;
    ctx.font = `24px ${FONT}`;
    wrap(ctx, PROFILE.tagline, c.w - (tx - c.x)).forEach((l, i) => ctx.fillText(l, tx, c.y + 160 + i * 34));

    const facts = [
      ["📍", `Based in ${PROFILE.location}`],
      ["💼", "Working at a software house — AI automation, web development & customer support"],
      ["🎓", "BS Computer Science — CAS University • UoG (currently studying)"],
      ["🚀", "8+ projects shipped · 95.32% mAP@50 on fruit detection"],
    ];
    ctx.font = `24px ${FONT}`;
    facts.forEach(([ic, txt], i) => {
      const fy = c.y + 330 + i * 54;
      ctx.font = `26px "Segoe UI Emoji", sans-serif`;
      ctx.fillText(ic, c.x + 20, fy);
      ctx.font = `24px ${FONT}`;
      ctx.fillStyle = COL.text;
      ctx.fillText(txt, c.x + 70, fy);
    });
    this.button(c.x + 20, c.y + c.h - 70, 330, 56, "Open full About section ↗", COL.cyan, () => this.onNavigate?.("about"), true);
    this.button(c.x + 370, c.y + c.h - 70, 220, 56, "View projects", COL.violet, () => this.open("projects"));
  }

  private drawProjects(c: { x: number; y: number; w: number; h: number }) {
    const ctx = this.ctx;
    ctx.fillStyle = COL.muted;
    ctx.font = `20px ${FONT}`;
    ctx.fillText("Click a project to open its live demo or code in a new tab.", c.x, c.y + 10);
    const rowH = (c.h - 40) / PROJECTS.length;
    PROJECTS.forEach((p, i) => {
      const y = c.y + 30 + i * rowH;
      const hov = this.hovering(c.x, y, c.w, rowH - 8);
      roundRect(ctx, c.x, y, c.w, rowH - 8, 12);
      ctx.fillStyle = hov ? "rgba(168,85,247,0.18)" : COL.panel;
      ctx.fill();
      ctx.strokeStyle = hov ? COL.violet : COL.line;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = p.accent[0];
      ctx.font = `800 24px ${MONO}`;
      ctx.fillText(p.no, c.x + 20, y + rowH / 2 + 4);
      ctx.fillStyle = COL.text;
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(p.title, c.x + 80, y + rowH / 2 - 4);
      ctx.fillStyle = COL.muted;
      ctx.font = `16px ${MONO}`;
      ctx.fillText(p.tech.slice(0, 5).join(" · "), c.x + 80, y + rowH / 2 + 20);
      const label = p.linkType === "Live Demo" ? "Live Demo ↗" : "GitHub ↗";
      ctx.font = `600 18px ${FONT}`;
      const lw = ctx.measureText(label).width + 36;
      roundRect(ctx, c.x + c.w - lw - 20, y + (rowH - 8) / 2 - 20, lw, 40, 20);
      ctx.fillStyle = p.linkType === "Live Demo" ? COL.cyan : "rgba(255,255,255,0.1)";
      ctx.fill();
      ctx.fillStyle = p.linkType === "Live Demo" ? "#04111a" : COL.text;
      ctx.fillText(label, c.x + c.w - lw - 2, y + (rowH - 8) / 2 + 7);
      this.regions.push({ x: c.x, y, w: c.w, h: rowH - 8, action: () => window.open(p.href, "_blank", "noopener") });
    });
  }

  private drawSkills(c: { x: number; y: number; w: number; h: number }) {
    const ctx = this.ctx;
    // logo strip
    const n = this.logos.length;
    const step = c.w / n;
    this.logos.forEach((l, i) => {
      const cx = c.x + step * i + step / 2;
      ctx.beginPath();
      ctx.arc(cx, c.y + 44, 40, 0, Math.PI * 2);
      ctx.fillStyle = "#fff8eb";
      ctx.fill();
      ctx.save();
      ctx.translate(cx - 22, c.y + 22);
      ctx.scale(44 / 24, 44 / 24);
      ctx.fillStyle = l.hex;
      ctx.fill(l.p);
      ctx.restore();
      ctx.fillStyle = COL.muted;
      ctx.font = `14px ${MONO}`;
      ctx.textAlign = "center";
      ctx.fillText(l.name, cx, c.y + 110);
      ctx.textAlign = "left";
    });
    // groups
    const cols = 3;
    const gw = (c.w - (cols - 1) * 20) / cols;
    const gh = (c.h - 150 - 20) / 2;
    SKILL_GROUPS.forEach((g, i) => {
      const gx = c.x + (i % cols) * (gw + 20);
      const gy = c.y + 140 + Math.floor(i / cols) * (gh + 20);
      roundRect(ctx, gx, gy, gw, gh, 14);
      ctx.fillStyle = COL.panel;
      ctx.fill();
      ctx.fillStyle = g.color;
      ctx.fillRect(gx + 14, gy, gw - 28, 3);
      ctx.fillStyle = COL.text;
      ctx.font = `700 22px ${FONT}`;
      ctx.fillText(g.title, gx + 20, gy + 40);
      ctx.font = `18px ${FONT}`;
      g.items.forEach((it, j) => {
        ctx.fillStyle = g.color;
        ctx.fillText("▸", gx + 20, gy + 74 + j * 28);
        ctx.fillStyle = COL.muted;
        ctx.fillText(it.name, gx + 44, gy + 74 + j * 28);
      });
    });
  }

  private drawExperience(c: { x: number; y: number; w: number; h: number }) {
    const ctx = this.ctx;
    const lx = c.x + 30;
    ctx.fillStyle = COL.line;
    ctx.fillRect(lx - 2, c.y + 10, 4, c.h - 20);
    const rowH = (c.h - 20) / TIMELINE.length;
    TIMELINE.forEach((e, i) => {
      const y = c.y + 10 + i * rowH;
      ctx.beginPath();
      ctx.arc(lx, y + 26, 14, 0, Math.PI * 2);
      ctx.fillStyle = e.color;
      ctx.fill();
      ctx.fillStyle = e.color;
      ctx.font = `600 17px ${MONO}`;
      ctx.fillText(`${e.kind === "work" ? "WORK" : "EDUCATION"} · ${e.date}${e.current ? " · CURRENT" : ""}`, lx + 40, y + 20);
      ctx.fillStyle = COL.text;
      ctx.font = `700 26px ${FONT}`;
      ctx.fillText(e.title, lx + 40, y + 54);
      ctx.fillStyle = COL.muted;
      ctx.font = `20px ${FONT}`;
      ctx.fillText(`${e.place} — ${e.points[0]}`, lx + 40, y + 86, c.w - 80);
    });
  }

  private drawContact(c: { x: number; y: number; w: number; h: number }) {
    const ctx = this.ctx;
    ctx.fillStyle = COL.text;
    ctx.font = `800 64px ${FONT}`;
    ctx.fillText("Have a project in mind?", c.x + 10, c.y + 70);
    ctx.fillStyle = COL.muted;
    ctx.font = `26px ${FONT}`;
    ctx.fillText("Let's build something great together — AI automations, full-stack apps or support workflows.", c.x + 10, c.y + 120, c.w - 20);
    const items: [string, string, string, () => void][] = [
      ["✉️  Email", PROFILE.email, COL.cyan, () => (window.location.href = `mailto:${PROFILE.email}`)],
      ["🐙  GitHub", "github.com/Moiz-Rajput78", COL.blue, () => window.open(PROFILE.github, "_blank", "noopener")],
      ["💼  LinkedIn", "linkedin.com/in/moiz-rajput", COL.violet, () => window.open(PROFILE.linkedin, "_blank", "noopener")],
    ];
    const bw = (c.w - 40) / 3;
    items.forEach(([label, val, col, act], i) => {
      const x = c.x + i * (bw + 20);
      const y = c.y + 180;
      const hov = this.hovering(x, y, bw, 160);
      roundRect(ctx, x, y, bw, 160, 18);
      ctx.fillStyle = hov ? `${col}30` : COL.panel;
      ctx.fill();
      ctx.strokeStyle = hov ? col : COL.line;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = `700 30px ${FONT}`;
      ctx.fillText(label, x + 28, y + 60);
      ctx.fillStyle = COL.text;
      ctx.font = `22px ${MONO}`;
      ctx.fillText(val, x + 28, y + 110, bw - 56);
      ctx.fillStyle = COL.dim;
      ctx.font = `16px ${FONT}`;
      ctx.fillText("Click to open ↗", x + 28, y + 140);
      this.regions.push({ x, y, w: bw, h: 160, action: act });
    });
    this.button(c.x + 10, c.y + 390, 380, 64, "Write me a message ↓", COL.cyan, () => this.onNavigate?.("contact"), true);
    this.button(c.x + 410, c.y + 390, 260, 64, "Open terminal", COL.muted, () => this.open("terminal"));
  }

  private drawTerminal(c: { x: number; y: number; w: number; h: number }, t: number) {
    const ctx = this.ctx;
    ctx.fillStyle = "#03050f";
    roundRect(ctx, c.x - 8, c.y - 8, c.w + 16, c.h + 16, 12);
    ctx.fill();
    ctx.font = `21px ${MONO}`;
    const lineH = 30;
    const chipsH = 64;
    const maxLines = Math.floor((c.h - chipsH - 20) / lineH) - 1;
    const lines: string[] = [];
    this.term.lines.forEach((l) => {
      // hard-wrap long lines
      const max = Math.floor((c.w - 30) / ctx.measureText("M").width);
      for (let i = 0; i < Math.max(1, l.length); i += max) lines.push(l.slice(i, i + max));
    });
    const visible = lines.slice(-maxLines);
    visible.forEach((l, i) => {
      ctx.fillStyle = l.startsWith("moiz@") ? COL.cyan : l.startsWith("command not found") ? COL.rose : COL.text;
      ctx.fillText(l, c.x + 10, c.y + 24 + i * lineH);
    });
    const py = c.y + 24 + visible.length * lineH;
    ctx.fillStyle = COL.green;
    ctx.fillText("moiz@ai-studio:~$ ", c.x + 10, py);
    const px = c.x + 10 + ctx.measureText("moiz@ai-studio:~$ ").width;
    ctx.fillStyle = COL.text;
    ctx.fillText(this.term.input, px, py);
    if (Math.sin(t * 6) > 0) {
      ctx.fillStyle = COL.cyan;
      ctx.fillRect(px + ctx.measureText(this.term.input).width + 2, py - 20, 12, 26);
    }
    // quick command chips (work without a keyboard, e.g. on tablets)
    const cmds = ["help", "about", "skills", "projects", "experience", "contact", "clear"];
    let cx = c.x;
    const cy = c.y + c.h - chipsH + 12;
    ctx.font = `600 19px ${MONO}`;
    cmds.forEach((cmd) => {
      const w = ctx.measureText(cmd).width + 36;
      this.button(cx, cy, w, 44, cmd, COL.green, () => this.run(cmd));
      cx += w + 12;
    });
    ctx.fillStyle = COL.dim;
    ctx.font = `16px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText("Type with your keyboard · Esc to leave", c.x + c.w, cy + 28);
    ctx.textAlign = "left";
  }

  dispose() {
    this.texture.dispose();
  }
}
