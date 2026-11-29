import Reveal from "./Reveal";

type Props = {
  index: string;
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: string;
  id?: string;
};

export default function SectionHeading({ index, eyebrow, title, accent, intro, id }: Props) {
  return (
    <Reveal className="max-w-3xl">
      <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-dim">
        <span className="rounded-full border border-line/25 px-2 py-0.5 text-fg/80">{index}</span>
        <span>{eyebrow}</span>
      </div>
      <h2 id={id} className="mt-4 font-display text-[40px] font-bold lowercase leading-[1] tracking-[-0.04em] sm:text-[52px] md:text-[64px]">
        {title}
        {accent ? <> <span className="text-grad">{accent}</span></> : <span className="text-violet">.</span>}
      </h2>
      {intro && <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-muted">{intro}</p>}
    </Reveal>
  );
}
