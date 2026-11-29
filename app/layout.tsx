import type { Metadata, Viewport } from "next";
import { PROFILE } from "@/components/data";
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
  themeColor: "#040711",
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before paint: applies the saved theme (key kept from the original site),
 * marks JS as available (enables scroll reveals) and skips the intro loader
 * after the first visit in a session.
 */
const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=localStorage.getItem('moiz-theme');if(t==='light'){d.setAttribute('data-theme','light');}if(sessionStorage.getItem('moiz-loaded')){d.classList.add('no-loader');}}catch(e){}})();`;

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
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
