type Props = {
  items: readonly string[];
  /** solid = accent band with dark text; outline = quiet band with outlined type. */
  variant?: "solid" | "outline";
};

/** Infinite horizontal ticker. The list is rendered twice so the -50% loop is seamless. */
export default function Marquee({ items, variant = "solid" }: Props) {
  const solid = variant === "solid";
  const row = [...items, ...items];

  return (
    <div
      className={`marquee relative overflow-hidden border-y py-4 md:py-5 ${
        solid ? "border-transparent bg-cyan text-on" : "border-line/10 text-fg"
      }`}
      aria-hidden="true"
    >
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {row.map((t, i) => (
              <li
                key={`${copy}-${i}`}
                className="flex items-center whitespace-nowrap font-display text-[28px] font-semibold uppercase leading-none tracking-[-0.02em] md:text-[40px]"
              >
                <span
                  style={
                    solid
                      ? undefined
                      : { color: "transparent", WebkitTextStroke: "1px rgb(var(--c-fg) / 0.55)" }
                  }
                >
                  {t}
                </span>
                <span className={`mx-6 text-[18px] md:mx-9 ${solid ? "" : "text-cyan"}`}>✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
