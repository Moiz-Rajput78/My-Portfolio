import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Hero from "@/components/Hero";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Projects from "@/components/Projects";
import Tech from "@/components/Tech";
import Workspace from "@/components/Workspace";

/**
 * Server-rendered page: all content is in the initial HTML (good for SEO);
 * interactive pieces hydrate on the client and the WebGL scene lazy-loads.
 */
export default function Page() {
  return (
    <>
      <Loader />
      <div className="aurora" aria-hidden="true" />
      <div className="grid-bg" aria-hidden="true" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" className="relative z-10 overflow-x-clip">
        <Hero />
        <Workspace />
        <About />
        <Experience />
        <Tech />
        <Projects />
        <Contact />
      </main>
    </>
  );
}
