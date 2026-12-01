import type { Metadata, Viewport } from "next";
import { PROFILE } from "@/components/data";
import { LANG_FONTS_URL } from "@/components/three/room/langs";
import "./globals.css";

const description =
  "Abdul Moiz — AI Automation & Full-Stack Developer. I build intelligent AI-powered systems, automate workflows and develop modern web applications with Python, Flask, Next.js and TypeScript.";

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.site),
  title: "Abdul Moiz | AI Automation & Full-Stack Developer — 2026",
  description,
  keywords: [
    "Abdul Moiz",
    "Moiz Rajput",
    "AI Automation",
    "AI Agents",
    "Full-Stack Developer",
    "Python Developer",
    "Next.js",
    "Flask",
    "Workflow Automation",
    "Portfolio",
  ],
  authors: [{ name: PROFILE.name, url: PROFILE.site }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: PROFILE.site,
    title: "Abdul Moiz | AI Automation & Full-Stack Developer",
    description,
    images: [{ url: PROFILE.photo, width: 730, height: 812, alt: "Abdul Moiz" }],
  },
  twitter: {
    card: "summary",
    title: "Abdul Moiz | AI Automation & Full-Stack Developer",
    description,
    images: [PROFILE.photo],
  },
  verification: { google: "RCPQT5GJWFW33NAHgODn5FuV-Wg6ES-7qQwrQgKA_2s" },
};

export const viewport: Viewport = {
  themeColor: "#121212",
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before paint: decides whether the 3D room (default) or the classic page is shown,
 * so the black cover avoids a flash of the classic page, and enables the custom cursor on
 * devices with a fine pointer.
 */
const bootScript = `(function(){try{var d=document.documentElement;var q=new URLSearchParams(location.search).get('view');var s=localStorage.getItem('home_view');var v=q==='classic'||q==='3d'?q:(s==='classic'?'classic':'3d');var gl=false;try{var c=document.createElement('canvas');gl=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){}if(!gl)v='classic';d.setAttribute('data-view',v);if(window.matchMedia('(pointer:fine)').matches&&innerWidth>768&&v==='classic')d.classList.add('has-cursor');if(v==='3d')d.classList.add('in-room');}catch(e){}})();`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  alternateName: PROFILE.brand,
  jobTitle: PROFILE.title,
  url: PROFILE.site,
  image: `${PROFILE.site}${PROFILE.photo}`,
  email: `mailto:${PROFILE.email}`,
  sameAs: [PROFILE.github, PROFILE.linkedin],
  knowsAbout: ["AI Automation", "AI Agents", "Full-Stack Web Development", "Python", "Next.js", "Flask", "Customer Support"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@200;300;400;500;600&family=Figtree:wght@100;300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* glyph-subset fonts (Urdu, Arabic, Hindi, Chinese, Japanese, Korean) for the 3D room's multilingual wall art */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href={LANG_FONTS_URL} rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
