import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Nav from "@/components/Nav";
import Projects from "@/components/Projects";
import { STACK_MARQUEE } from "@/components/data";

/**
 * Server-rendered page: all content is in the initial HTML (good for SEO);
 * only small interactive pieces hydrate on the client.
 */
export default function Page() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" className="relative z-10 overflow-x-clip">
        <Hero />
        <Marquee items={["Get in touch", "Open to work", "Let's build something"]} variant="solid" />
        <About />
        <Projects />
        <Marquee items={STACK_MARQUEE} variant="outline" />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
