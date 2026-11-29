import { AREAS, type AreaKey } from "./data";
import { AreaIcon } from "./ui/Icons";

/** Node positions in a 600×600 viewBox (mirrors the 3D layout). */
const NODE: Record<AreaKey, { x: number; y: number }> = {
  ai: { x: 150, y: 175 },
  web: { x: 455, y: 205 },
  support: { x: 285, y: 470 },
};
const HUB = { x: 300, y: 300 };

type Props = {
  active: AreaKey | null;
  onHover: (k: AreaKey | null) => void;
  onSelect: (k: AreaKey) => void;
};

/**
 * Lightweight SVG/CSS version of the hero universe. Used as the SSR placeholder
 * while WebGL loads, and permanently on phones, low-power devices,
 * reduced-motion and when WebGL is unavailable.
 */
export default function HeroFallback({ active, onHover, onSelect }: Props) {
  const keys = AREAS.map((a) => a.key);
  const ring: [AreaKey, AreaKey][] = [
    ["ai", "web"],
    ["web", "support"],
    ["support", "ai"],
  ];

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px]">
      <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="hub-glow">
            <stop offset="0%" stopColor="rgb(var(--c-blue))" stopOpacity="0.55" />
            <stop offset="100%" stopColor="rgb(var(--c-blue))" stopOpacity="0" />
          </radialGradient>
          {AREAS.map((a) => (
            <radialGradient key={a.key} id={`glow-${a.key}`}>
              <stop offset="0%" stopColor={a.color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={a.color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        {/* orbit rings */}
        <circle cx={HUB.x} cy={HUB.y} r="250" fill="none" stroke="rgb(var(--c-line))" strokeOpacity="0.08" />
        <circle cx={HUB.x} cy={HUB.y} r="180" fill="none" stroke="rgb(var(--c-line))" strokeOpacity="0.1" strokeDasharray="2 8" className="spin-slow" style={{ transformOrigin: "300px 300px" }} />

        {/* cluster-to-cluster arcs */}
        {ring.map(([a, b]) => {
          const p = NODE[a];
          const q = NODE[b];
          const mx = (p.x + q.x) / 2;
          const my = (p.y + q.y) / 2;
          const cx = HUB.x + (mx - HUB.x) * 1.5;
          const cy = HUB.y + (my - HUB.y) * 1.5;
          const on = active === a || active === b;
          return (
            <path
              key={`${a}-${b}`}
              d={`M${p.x},${p.y} Q${cx},${cy} ${q.x},${q.y}`}
              fill="none"
              stroke={AREAS.find((x) => x.key === a)!.color}
              strokeOpacity={on ? 0.7 : 0.22}
              strokeWidth="1.2"
              className="dash-flow"
              style={{ transition: "stroke-opacity .4s" }}
            />
          );
        })}

        {/* hub spokes */}
        {keys.map((k) => {
          const area = AREAS.find((a) => a.key === k)!;
          const on = active === k;
          return (
            <g key={k}>
              <circle cx={NODE[k].x} cy={NODE[k].y} r="120" fill={`url(#glow-${k})`} opacity={on ? 1 : 0.6} style={{ transition: "opacity .4s" }} />
              <line
                x1={HUB.x}
                y1={HUB.y}
                x2={NODE[k].x}
                y2={NODE[k].y}
                stroke={area.color}
                strokeOpacity={on ? 0.9 : 0.35}
                strokeWidth="1.5"
                className="dash-flow"
                style={{ transition: "stroke-opacity .4s" }}
              />
            </g>
          );
        })}

        {/* hub */}
        <circle cx={HUB.x} cy={HUB.y} r="90" fill="url(#hub-glow)" />
        <g style={{ transformOrigin: "300px 300px" }} className="spin-slow">
          <polygon points="300,262 334,300 300,338 266,300" fill="none" stroke="rgb(var(--c-cyan))" strokeOpacity="0.8" strokeWidth="1.5" />
        </g>
        <circle cx={HUB.x} cy={HUB.y} r="14" fill="rgb(var(--c-blue))" />
        <circle cx={HUB.x} cy={HUB.y} r="50" fill="none" stroke="rgb(var(--c-violet))" strokeOpacity="0.5" />

        {/* small decorative particles */}
        {[
          [90, 380], [520, 420], [470, 80], [120, 520], [560, 300], [60, 260], [380, 560], [230, 60],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.2 : 1.4} fill="rgb(var(--c-cyan))" opacity="0.6" />
        ))}
      </svg>

      {AREAS.map((a, i) => {
        const on = active === a.key;
        return (
          <button
            key={a.key}
            type="button"
            onMouseEnter={() => onHover(a.key)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(a.key)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(a.key)}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(NODE[a.key].x / 600) * 100}%`, top: `${(NODE[a.key].y / 600) * 100}%` }}
            aria-label={`${a.label} — see experience`}
          >
            <span className="float-y block" style={{ animationDelay: `${i * -2}s` }}>
            <span
              className={`glass flex flex-col items-center gap-2 rounded-2xl px-3 py-3 transition duration-300 sm:px-4 ${on ? "scale-110" : ""}`}
              style={{ boxShadow: on ? `0 0 0 1px ${a.color}, 0 12px 40px -8px ${a.color}` : undefined }}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl sm:h-12 sm:w-12" style={{ background: `${a.color}22`, color: a.color }}>
                <AreaIcon area={a.key} width={22} height={22} />
              </span>
              <span className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.16em] text-fg sm:text-[10px]">{a.label}</span>
            </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
