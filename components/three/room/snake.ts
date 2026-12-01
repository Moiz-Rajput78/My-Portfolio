/**
 * Snake for the portrait monitor (540×960 canvas → 18×32 cells of 30px).
 * A module-level singleton: the 3D monitor draws it and the DOM overlay (score, d-pad) reads/controls it.
 */

export const COLS = 18;
export const ROWS = 32;
const CELL = 30;
type Dir = "up" | "down" | "left" | "right";
const VEC: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

class SnakeGame {
  state: "idle" | "playing" | "over" = "idle";
  snake: { x: number; y: number }[] = [];
  dir: Dir = "right";
  queued: Dir[] = [];
  food = { x: 10, y: 10 };
  score = 0;
  best = 0;
  private acc = 0;
  private step = 0.12;
  private flash = 0;

  constructor() {
    try {
      this.best = Number(localStorage.getItem("snake_best") || 0);
    } catch {
      /* ignore */
    }
    this.reset();
  }

  reset() {
    // start near the bottom heading up: ~20 cells of runway before the first wall
    this.snake = [
      { x: 9, y: 24 },
      { x: 9, y: 25 },
      { x: 9, y: 26 },
    ];
    this.dir = "up";
    this.queued = [];
    this.score = 0;
    this.step = 0.15;
    this.placeFood();
  }

  start() {
    if (this.state === "playing") return;
    this.reset();
    this.state = "playing";
  }

  /** Turn (ignores 180° reversals; keeps a small queue so quick key combos aren't lost). */
  turn(d: Dir) {
    if (this.state !== "playing") return;
    const last = this.queued.length ? this.queued[this.queued.length - 1] : this.dir;
    if (d === last || d === OPP[last]) return;
    if (this.queued.length < 3) this.queued.push(d);
  }

  private placeFood() {
    for (let i = 0; i < 200; i++) {
      const f = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
      if (!this.snake.some((s) => s.x === f.x && s.y === f.y)) {
        this.food = f;
        return;
      }
    }
  }

  update(dt: number) {
    this.flash = Math.max(0, this.flash - dt);
    if (this.state !== "playing") return;
    this.acc += dt;
    while (this.acc >= this.step) {
      this.acc -= this.step;
      const next = this.queued.shift();
      if (next) this.dir = next;
      const [dx, dy] = VEC[this.dir];
      const head = { x: this.snake[0].x + dx, y: this.snake[0].y + dy };
      const hitWall = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS;
      const hitSelf = this.snake.some((s, i) => i < this.snake.length - 1 && s.x === head.x && s.y === head.y);
      if (hitWall || hitSelf) {
        this.state = "over";
        if (this.score > this.best) {
          this.best = this.score;
          try {
            localStorage.setItem("snake_best", String(this.best));
          } catch {
            /* ignore */
          }
        }
        return;
      }
      this.snake.unshift(head);
      if (head.x === this.food.x && head.y === this.food.y) {
        this.score += 10;
        this.flash = 0.15;
        this.step = Math.max(0.06, 0.15 - this.score * 0.0004);
        this.placeFood();
      } else {
        this.snake.pop();
      }
    }
  }

  draw(g: CanvasRenderingContext2D, w: number, h: number, blink: boolean) {
    g.fillStyle = "#0b0f0c";
    g.fillRect(0, 0, w, h);
    // faint grid
    g.strokeStyle = "rgba(208,255,62,.05)";
    g.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      g.beginPath();
      g.moveTo(x * CELL, 0);
      g.lineTo(x * CELL, h);
      g.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      g.beginPath();
      g.moveTo(0, y * CELL);
      g.lineTo(w, y * CELL);
      g.stroke();
    }
    // food
    const fx = this.food.x * CELL + CELL / 2,
      fy = this.food.y * CELL + CELL / 2;
    g.fillStyle = "#ff5a4d";
    g.beginPath();
    g.arc(fx, fy, CELL * 0.36 + (this.flash > 0 ? 4 : 0), 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#6ee07a";
    g.fillRect(fx - 1, fy - CELL * 0.5, 3, 7);
    // snake
    this.snake.forEach((s, i) => {
      const t = 1 - i / Math.max(1, this.snake.length);
      g.fillStyle = `hsl(${78 + t * 8},${70 + t * 25}%,${38 + t * 22}%)`;
      g.beginPath();
      g.roundRect(s.x * CELL + 2, s.y * CELL + 2, CELL - 4, CELL - 4, i === 0 ? 10 : 7);
      g.fill();
    });
    const hd = this.snake[0];
    g.fillStyle = "#0b0f0c";
    const [dx, dy] = VEC[this.dir];
    const ex = dy !== 0 ? 6 : 0,
      ey = dx !== 0 ? 6 : 0;
    [-1, 1].forEach((sgn) => {
      g.beginPath();
      g.arc(hd.x * CELL + CELL / 2 + dx * 5 + ex * sgn, hd.y * CELL + CELL / 2 + dy * 5 + ey * sgn, 3.2, 0, Math.PI * 2);
      g.fill();
    });
    // HUD
    g.fillStyle = "rgba(11,15,12,.75)";
    g.fillRect(0, 0, w, 40);
    g.fillStyle = "#d0ff3e";
    g.font = "700 20px ui-monospace, Menlo, Consolas, monospace";
    g.textAlign = "left";
    g.fillText(`SCORE ${this.score}`, 14, 27);
    g.textAlign = "right";
    g.fillText(`BEST ${this.best}`, w - 14, 27);
    g.textAlign = "center";
    if (this.state !== "playing") {
      g.fillStyle = "rgba(11,15,12,.78)";
      g.fillRect(40, h / 2 - 150, w - 80, 300);
      g.strokeStyle = "#d0ff3e";
      g.lineWidth = 3;
      g.strokeRect(40, h / 2 - 150, w - 80, 300);
      g.fillStyle = "#d0ff3e";
      g.font = "800 54px ui-monospace, Menlo, Consolas, monospace";
      g.fillText(this.state === "over" ? "GAME OVER" : "SNAKE", w / 2, h / 2 - 60);
      g.fillStyle = "#e8eadf";
      g.font = "600 22px ui-monospace, Menlo, Consolas, monospace";
      if (this.state === "over") g.fillText(`score ${this.score}`, w / 2, h / 2 - 15);
      g.fillText("arrows / WASD to steer", w / 2, h / 2 + 30);
      if (blink) {
        g.fillStyle = "#d0ff3e";
        g.font = "700 24px ui-monospace, Menlo, Consolas, monospace";
        g.fillText("press SPACE to " + (this.state === "over" ? "retry" : "start"), w / 2, h / 2 + 100);
      }
    }
  }
}

let instance: SnakeGame | null = null;
/** Lazily created so nothing touches `localStorage` on the server. */
export const getSnake = () => (instance ??= new SnakeGame());
export type { Dir };
