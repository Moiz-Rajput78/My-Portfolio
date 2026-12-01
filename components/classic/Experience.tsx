import { TIMELINE } from "../data";

/** Work + education in the same card language as the About section (kept out of the "selected works" scroller). */
export default function Experience() {
  const work = TIMELINE.filter((e) => e.kind === "work");
  const education = TIMELINE.filter((e) => e.kind === "education");

  return (
    <section id="experience" aria-labelledby="exp-title">
      <h2 id="exp-title" className="section_title">
        Experience
      </h2>

      <div className="exp_grid">
        {work.map((e) => (
          <article key={`${e.place}-${e.title}`} className="card exp exp_main">
            <div className="exp_top">
              <div>
                <h3>{e.place}</h3>
                <p className="role">{e.title}</p>
              </div>
              <div className="meta">
                {e.current && <span className="live">Current</span>}
                <span>{e.date}</span>
                {e.location && <span>{e.location}</span>}
              </div>
            </div>
            <ul>
              {e.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        ))}

        <div className="card exp exp_edu">
          <h3>Education</h3>
          <ul className="edu">
            {education.map((e) => (
              <li key={e.title}>
                <b>{e.title}</b>
                <span>{e.place}</span>
                <em>{e.date}</em>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
