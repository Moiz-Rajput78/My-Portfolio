/** Rotating "GET IN TOUCH ✦ BOOK A CALL" badge. Characters are placed on a circle with CSS transforms. */
const TEXT = "✦ GET IN TOUCH ✦ BOOK A CALL ";

export default function CircleText() {
  const chars = [...TEXT];
  const radius = 54;
  return (
    <a href="#contacts" className="circle_text" aria-label="Get in touch — jump to contact">
      <span className="spin-ring" aria-hidden="true">
        {chars.map((c, i) => (
          <span key={i} className="ch" style={{ transform: `rotate(${(i / chars.length) * 360}deg) translate(0, -${radius}px)` }}>
            {c}
          </span>
        ))}
      </span>
      <span className="center" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      </span>
    </a>
  );
}
