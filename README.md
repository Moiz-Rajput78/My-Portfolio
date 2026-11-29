# Abdul Moiz — 3D Developer Portfolio (2026)

AI Automation & Full-Stack Developer portfolio. Next.js 14 (App Router) + React Three Fiber + Drei + Tailwind.

## Run

```bash
npm install        # install dependencies
npm run dev        # dev server → http://localhost:3000
npm run lint       # ESLint (next/core-web-vitals)
npm run typecheck  # TypeScript
npm run build      # production build
npm start          # serve the production build
```

Deploy: push the `3d-portfolio` branch — Vercel builds it automatically.

## Structure

```
app/              layout.tsx (SEO, JSON-LD, theme boot) · page.tsx · globals.css
components/
  data.ts         ALL content: profile, links, services, timeline, projects, skills
  techIcons.ts    Brand logos (Simple Icons, CC0) for the 3D tech balls
  Hero.tsx        Intro + 3D workstation (poster image on phones / no WebGL)
  About.tsx       Overview + profile card + tilting service cards
  Experience.tsx  Vertical timeline (work + education)
  Tech.tsx        3D tech balls (one WebGL canvas) + skill groups
  Projects.tsx    Filterable project cards
  Contact.tsx     Working contact form (FormSubmit) + AI globe + stars + footer
  three/          Workstation, TechBalls, AIGlobe, Stars, parts (shared 3D pieces)
  ui/             Reveal, Tilt, SectionHeading, Icons, three-utils
public/models/workstation.glb   Compressed 3D desk (1.4 MB)
public/images/                  Photo, logo, hero poster, project screenshot
```

## Design

Dark grid canvas (#121213), Parkinsans + Geist Mono + Patrick Hand, pastel accents
(lavender, pink, coral, orange, blue, green), lowercase headings and pill buttons.
The hero is an editable **moiz** wordmark: annotation pills link to sections, and the
tool dock (colour, type, spacing, weight, opacity) edits a selected letter — or all of them.

## The working PC ("my desk" section)

- **Monitor** runs "Moiz OS" (`components/three/MoizOS.ts`), drawn live onto the screen texture:
  boot screen, desktop, taskbar with real clock, and apps — AI Studio (live dashboard),
  About, Projects (click to open links), Skills, Experience, Contact and a Terminal.
- **Click the monitor** → camera flies to the screen; click apps, type in the terminal
  (`help`, `about`, `skills`, `projects`, `open 1`, `contact`, `exit` …). **Esc** leaves.
- **Click the PC tower** (or the Power pill) → power off/on with a BIOS boot sequence.
- Case/CPU/GPU fans spin, keyboard has an RGB wave, RGB lights pulse; all stop when powered off.

## Editing content

Edit `components/data.ts` only — every section reads from it.
Note: the Todo repo URL ends with a `.` on purpose (`ToDo-Application.` is the real repo name).

## Contact form

Messages go to the email in `components/data.ts` via FormSubmit (no backend, no API keys).
The very first submission sends an **"Activate Form"** email to that inbox — click it once.

## Performance / accessibility

- 3D only loads where WebGL works and reduced motion / data-saver are off; the hero model loads on screens ≥ 768px (phones get a pre-rendered image).
- All tech balls share one WebGL canvas; every canvas pauses when it is off-screen.
- All content is server-rendered (SEO); scroll reveals only hide content when JS runs.
- Reduced motion disables tilt, reveals, the loader and animations.

## Credits

- 3D model: "Gaming Desktop PC" by Yolala1232 — CC-BY-4.0 (screen texture replaced with an AI dashboard). Credit is shown in the footer.
- Logos: Simple Icons — CC0.
- Layout inspired by ladunjexa/reactjs18-3d-portfolio (MIT).
