import { STACK_MARQUEE } from "../data";

/** Endless slider with faded edges (pauses on hover). The list is duplicated so the loop is seamless. */
export default function LogoSlider() {
  return (
    <div className="logos" aria-label="Tools I work with">
      {[0, 1].map((copy) => (
        <div key={copy} className="logo_slider" aria-hidden={copy === 1 ? "true" : undefined}>
          {STACK_MARQUEE.map((t) => (
            <span key={`${copy}-${t}`}>{t}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
