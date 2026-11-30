import type { Config } from "tailwindcss";

/** Colors are CSS-variable driven (see app/globals.css) so the dark/light toggle works everywhere. */
const token = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        "bg-2": token("bg-2"),
        surface: token("surface"),
        fg: token("fg"),
        muted: token("muted"),
        dim: token("dim"),
        line: token("line"),
        on: token("on"),
        cyan: token("cyan"),
        blue: token("blue"),
        violet: token("violet"),
        coral: token("coral"),
        orange: token("orange"),
        green: token("green"),
      },
      fontFamily: {
        display: ["'Bricolage Grotesque'", "system-ui", "sans-serif"],
        sans: ["'Bricolage Grotesque'", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["'Geist Mono'", "ui-monospace", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
