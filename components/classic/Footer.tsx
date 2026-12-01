import Image from "next/image";
import { PROFILE, SERVICE_LINKS } from "../data";

export default function Footer() {
  return (
    <footer>
      <div className="line_copyright" />
      <div className="footer">
        <div className="col">
          <div className="logo">
            <Image src={PROFILE.logo} alt="" width={44} height={44} />
            Moiz
          </div>
          <small>AI automation &amp; full-stack developer building agents, workflows and web apps.</small>
        </div>
        <nav className="col" aria-label="Links">
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={`mailto:${PROFILE.email}`}>Email</a>
        </nav>
        <nav className="col" aria-label="Sections">
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
        </nav>
        <div className="col" aria-label="Services">
          {SERVICE_LINKS.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>
      <span className="copyright">Made with ❤ by {PROFILE.brand} · © 2026</span>
    </footer>
  );
}
