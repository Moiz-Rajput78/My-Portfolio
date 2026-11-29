# Abdul Moiz — 3D Developer Portfolio (2026)

"The digital universe of an AI & full-stack developer". Next.js 14 (App Router) + React Three Fiber + Tailwind.

## Run

```bash
npm install        # install dependencies
npm run dev        # dev server → http://localhost:3000
npm run lint       # ESLint (next/core-web-vitals)
npm run typecheck  # TypeScript
npm run build      # production build
npm start          # serve the production build
```

Deploy: push to the GitHub repo connected to Vercel, or `vercel --prod`.

## Structure

```
app/
  layout.tsx          SEO metadata, JSON-LD, theme boot script, fonts
  page.tsx            Server-rendered page composing all sections
  globals.css         Design tokens (dark/light), glass, tilt, reveal, loader, reduced-motion
components/
  data.ts             ALL content: profile, links, projects, skills, education, areas
  Loader.tsx          Intro animation (first visit per session)
  Nav.tsx             Header, active section, scroll progress, theme toggle, mobile menu
  Hero.tsx            Hero copy + 3D/fallback switching, lazy-loads the scene
  HeroFallback.tsx    Lightweight SVG version (phones, reduced motion, no WebGL)
  three/HeroScene.tsx React Three Fiber scene (AI / Web / Support clusters)
  About.tsx  Skills.tsx  Projects.tsx  ProjectVisual.tsx  Experience.tsx  Education.tsx  Contact.tsx
  ui/                 Reveal, Tilt, SectionHeading, Icons
public/images/        Pic.png (profile photo), mr-logo.png
```

## Editing content

Edit `components/data.ts` only — every section reads from it.
Note: the Todo repo URL ends with a `.` on purpose (`ToDo-Application.` is the real repo name).

## Performance / accessibility

- WebGL only loads on screens ≥ 768px with WebGL support, and not when reduced motion, data-saver or very low-end hardware is detected; otherwise the SVG fallback is shown.
- The render loop pauses when the hero is off-screen; DPR is capped at 1.75.
- All content is server-rendered (SEO); scroll reveals only hide content when JS runs.
- Reduced motion disables tilt, reveals, the loader and animations.
