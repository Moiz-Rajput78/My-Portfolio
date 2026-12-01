"use client";

import About from "./About";
import Archive from "./Archive";
import Contact from "./Contact";
import Cursor from "./Cursor";
import Experience from "./Experience";
import Footer from "./Footer";
import Hero from "./Hero";
import LogoSlider from "./LogoSlider";
import Navbar from "./Navbar";
import SelectedWorks from "./SelectedWorks";

/** The classic one-page portfolio. */
export default function ClassicHome() {
  return (
    <>
      <a href="#main" className="sr-only-link">
        Skip to content
      </a>
      <Cursor />
      <header id="top" className="header">
        <Navbar />
        <Hero />
      </header>
      <main id="main">
        <About />
        <div className="line_section_divider" />
        <SelectedWorks />
        <div className="line_section_divider" />
        <Archive />
        <div className="line_section_divider" />
        <Experience />
        <LogoSlider />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
