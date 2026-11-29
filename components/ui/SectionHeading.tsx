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
      <div className="flex items-center gap-3">
        <span className="font-mono text-[11px] text-dim">{index}</span>
        <span className="h-px w-10 bg-gradient-to-r from-cyan to-transparent" />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h2 id={id} className="mt-4 font-display text-[32px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[40px] md:text-[52px]">
        {title} {accent && <span className="text-grad">{accent}</span>}
      </h2>
      {intro && <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-muted">{intro}</p>}
    </Reveal>
  );
}
