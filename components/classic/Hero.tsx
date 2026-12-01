import { HERO_NOTES, PROFILE } from "../data";
import { GitHubIcon, LinkedInIcon } from "../ui/Icons";
import { WorkLink } from "./Navbar";
import CircleText from "./CircleText";

/** Hero copy + hand-drawn annotations (all pure CSS/SVG animation, so it renders on the server). */
export default function Hero() {
  return (
    <>
      <section className="info_header" aria-labelledby="hero-title">
        <div className="hello" aria-hidden="true">
          <span className="wave">👋</span>
        </div>

        <h1 id="hero-title" className="info">
          <span className="rise" style={{ animationDelay: "0.1s" }}>
            I&apos;m <span className="accent">Moiz</span> Rajput
          </span>
        </h1>

        <div className="job">
          <div className="job_line" aria-hidden="true" />
          <span className="info" style={{ position: "relative" }}>
            <span className="circled rise" style={{ animationDelay: "0.35s" }}>
              AI Automation
              {/* hand-drawn ring around the job title */}
              <svg className="draw" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength={1} d="M150 8 C 255 6, 296 30, 288 54 C 280 82, 190 96, 120 92 C 40 88, 4 66, 12 40 C 20 16, 90 6, 175 10" />
              </svg>
              {/* annotation: arrow + handwritten words */}
              <span className="notes" aria-hidden="true">
                <svg viewBox="0 0 90 90">
                  <path pathLength={1} d="M10 70 C 20 30, 50 18, 78 22 M66 8 L80 22 L64 34" />
                </svg>
                <ul>
                  {HERO_NOTES.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </span>
            </span>{" "}
            <span className="rise" style={{ animationDelay: "0.5s" }}>
              Developer
            </span>
          </span>
        </div>
        <span className="info info_city">{PROFILE.location}</span>
      </section>

      <section className="header_footer" aria-label="Social links">
        <div className="hf_line" />
        <div className="hf_all_links">
          <div className="hf_social">
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <GitHubIcon />
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
          </div>
          <div className="hf_work_link">
            <WorkLink href={PROFILE.github}>GitHub</WorkLink>
            <WorkLink href={`mailto:${PROFILE.email}?subject=Let%27s%20collaborate`}>Mail</WorkLink>
          </div>
        </div>
      </section>
      <CircleText />
    </>
  );
}
