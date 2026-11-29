import type { ProjectVisual as Kind } from "./data";

/** Small, project-specific SVG illustrations — no image downloads needed. */
export default function ProjectVisual({ kind, a, b }: { kind: Kind; a: string; b: string }) {
  const stroke = { fill: "none", stroke: a, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const soft = (o: number) => ({ fill: a, fillOpacity: o });

  return (
    <svg viewBox="0 0 320 150" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`pv-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </linearGradient>
      </defs>

      {kind === "agent" && (
        <g>
          {/* chat command → task board */}
          <rect x="30" y="30" width="110" height="34" rx="17" {...soft(0.15)} stroke={a} strokeOpacity="0.6" />
          <text x="45" y="52" fontSize="11" fontFamily="JetBrains Mono, monospace" fill={a}>
            assign task →
          </text>
          <path d="M140 47 C 170 47, 170 75, 196 75" {...stroke} className="dash-flow" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={196} y={28 + i * 34} width="96" height="26" rx="6" fill="rgb(var(--c-surface))" fillOpacity="0.7" stroke={i === 1 ? a : b} strokeOpacity="0.6" />
              <circle cx={208} cy={41 + i * 34} r="4" fill={i === 1 ? a : b} />
              <rect x={218} y={38 + i * 34} width={50 - i * 8} height="6" rx="3" fill={i === 1 ? a : b} opacity="0.6" />
            </g>
          ))}
          <circle cx="70" cy="105" r="18" fill={`url(#pv-${kind})`} opacity="0.9" />
          <path d="M62 105h16M70 97v16" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {kind === "rag" && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${36 + i * 10} ${26 + i * 10})`}>
              <rect width="62" height="80" rx="6" fill="rgb(var(--c-surface))" fillOpacity="0.85" stroke={a} strokeOpacity="0.6" />
              {[0, 1, 2, 3].map((l) => (
                <rect key={l} x="9" y={14 + l * 13} width={l === 3 ? 26 : 44} height="5" rx="2.5" fill={a} opacity="0.45" />
              ))}
            </g>
          ))}
          <path d="M126 80 H170" {...stroke} className="dash-flow" />
          {Array.from({ length: 12 }).map((_, i) => (
            <circle key={i} cx={186 + (i % 4) * 18} cy={50 + Math.floor(i / 4) * 22} r={i === 5 ? 6 : 4} fill={i === 5 ? b : a} opacity={i === 5 ? 1 : 0.5} />
          ))}
          <path d="M246 72 H270" {...stroke} />
          <rect x="270" y="56" width="34" height="34" rx="9" fill={`url(#pv-${kind})`} />
          <text x="287" y="78" fontSize="11" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fill="white">
            AI
          </text>
        </g>
      )}

      {kind === "meeting" && (
        <g>
          {Array.from({ length: 34 }).map((_, i) => {
            const h = 8 + Math.abs(Math.sin(i * 0.9) * 34) + (i % 5) * 3;
            return <rect key={i} x={22 + i * 8} y={60 - h / 2} width="4" height={h} rx="2" fill={i < 15 ? a : b} opacity={0.75} />;
          })}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${30 + i * 140} 100)`}>
              <circle cx="10" cy="12" r="8" fill={i ? b : a} />
              <rect x="24" y="5" width="96" height="6" rx="3" fill={i ? b : a} opacity="0.55" />
              <rect x="24" y="15" width="64" height="6" rx="3" fill="rgb(var(--c-muted))" opacity="0.4" />
            </g>
          ))}
        </g>
      )}

      {kind === "vision" && (
        <g>
          {[
            { x: 40, y: 34, r: 24, label: "apple 0.97" },
            { x: 150, y: 42, r: 20, label: "orange 0.94" },
            { x: 250, y: 50, r: 22, label: "banana 0.91" },
          ].map((o, i) => (
            <g key={i}>
              <circle cx={o.x + 32} cy={o.y + 40} r={o.r} fill={i === 1 ? b : a} opacity="0.35" />
              <rect x={o.x} y={o.y + 6} width="64" height="68" rx="4" fill="none" stroke={i === 1 ? b : a} strokeWidth="1.6" strokeDasharray="5 3" />
              <rect x={o.x} y={o.y - 8} width="70" height="14" rx="3" fill={i === 1 ? b : a} />
              <text x={o.x + 4} y={o.y + 2} fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="white">
                {o.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {kind === "analytics" && (
        <g>
          <path d="M30 120 H290 M30 120 V24" stroke="rgb(var(--c-muted))" strokeOpacity="0.35" />
          {[44, 70, 52, 90, 66, 104, 82].map((h, i) => (
            <rect key={i} x={46 + i * 34} y={120 - h} width="18" height={h} rx="4" fill={`url(#pv-${kind})`} opacity={0.35 + i * 0.09} />
          ))}
          <path d="M55 90 L89 68 L123 82 L157 46 L191 62 L225 30 L259 44" {...stroke} stroke={b} />
          <circle cx="225" cy="30" r="5" fill={b} />
        </g>
      )}

      {kind === "expense" && (
        <g>
          <circle cx="80" cy="76" r="44" fill="none" stroke={a} strokeOpacity="0.25" strokeWidth="14" />
          <circle cx="80" cy="76" r="44" fill="none" stroke={a} strokeWidth="14" strokeDasharray="160 400" transform="rotate(-90 80 76)" />
          <circle cx="80" cy="76" r="44" fill="none" stroke={b} strokeWidth="14" strokeDasharray="70 400" strokeDashoffset="-165" transform="rotate(-90 80 76)" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="160" y={30 + i * 24} width="130" height="18" rx="5" fill="rgb(var(--c-surface))" fillOpacity="0.7" stroke={a} strokeOpacity="0.3" />
              <rect x="168" y={37 + i * 24} width={46 + (i % 2) * 18} height="5" rx="2.5" fill={a} opacity="0.6" />
              <rect x="256" y={37 + i * 24} width="26" height="5" rx="2.5" fill={b} opacity="0.8" />
            </g>
          ))}
        </g>
      )}

      {kind === "todo" && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="56" y={20 + i * 29} width="208" height="22" rx="6" fill="rgb(var(--c-surface))" fillOpacity="0.7" stroke={a} strokeOpacity="0.3" />
              <rect x="64" y={25 + i * 29} width="12" height="12" rx="3" fill={i < 2 ? a : "none"} stroke={a} />
              {i < 2 && <path d={`M67 ${31 + i * 29} l3 3 l5 -6`} stroke="white" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
              <rect x="86" y={28 + i * 29} width={120 - i * 14} height="6" rx="3" fill={i < 2 ? "rgb(var(--c-muted))" : a} opacity={i < 2 ? 0.35 : 0.7} />
            </g>
          ))}
        </g>
      )}

      {kind === "auth" && (
        <g>
          <rect x="40" y="30" width="140" height="90" rx="10" fill="rgb(var(--c-surface))" fillOpacity="0.75" stroke={a} strokeOpacity="0.5" />
          <rect x="54" y="48" width="112" height="16" rx="5" fill="none" stroke={a} strokeOpacity="0.5" />
          <rect x="54" y="72" width="112" height="16" rx="5" fill="none" stroke={a} strokeOpacity="0.5" />
          <text x="60" y="84" fontSize="10" fontFamily="JetBrains Mono, monospace" fill={a}>
            ••••••••
          </text>
          <rect x="54" y="96" width="112" height="14" rx="5" fill={`url(#pv-${kind})`} />
          <g transform="translate(222 40)">
            <path d="M14 30 V20 a16 16 0 0 1 32 0 V30" {...stroke} stroke={b} strokeWidth="3" />
            <rect x="4" y="30" width="52" height="42" rx="8" fill={`url(#pv-${kind})`} />
            <circle cx="30" cy="48" r="5" fill="white" />
            <rect x="28.5" y="50" width="3" height="10" rx="1.5" fill="white" />
          </g>
        </g>
      )}
    </svg>
  );
}
