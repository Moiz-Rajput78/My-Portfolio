"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PROFILE, SKILLS } from "../data";

/** Photo that drifts slightly toward the pointer while hovered (same trick as the memoji on the reference). */
function Memoji() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPos({ x: ((e.clientX - r.left - r.width / 2) / r.width) * 10, y: ((e.clientY - r.top - r.height / 2) / r.height) * 10 });
      }}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      onClick={() => document.getElementById("contacts")?.scrollIntoView({ behavior: "smooth" })}
      role="presentation"
    >
      <Image
        className="memoji"
        src={PROFILE.photo}
        alt={`${PROFILE.name} portrait`}
        width={120}
        height={130}
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
      />
    </div>
  );
}

export default function About() {
  const lets = useRef<HTMLDivElement>(null);

  // Draw the underline under "let's have a chat." once it scrolls into view.
  useEffect(() => {
    const el = lets.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && el.classList.add("is-in"), { threshold: 0.8 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <div className="about_title">
        <h2 id="about-title" className="section_title">
          About
        </h2>
        <Memoji />
      </div>

      <div className="detailed">
        <div className="story card">
          <p>
            Hey, I&apos;m Moiz, nice to meet you!
            <br />
            Based in Pakistan, studying Computer Science at CAS University and interning at Euroshub in Rawalpindi.
          </p>
          <p>
            I build AI agents, RAG assistants, computer-vision models and the full-stack web apps around them. Python, FastAPI, Flask, Next.js and
            TypeScript are my daily tools, and I like turning messy, repetitive processes into flows that run on their own.
          </p>
          <p>
            Right now I&apos;m looking for teams and clients who need AI automation that actually ships. If you want to learn more about me...
          </p>
          <div className="lets" ref={lets}>
            <a id="chat" href="#contacts">
              let&apos;s have a chat.
            </a>
            <svg viewBox="0 0 160 14" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength={1} d="M2 9 C 30 2, 55 12, 84 6 S 135 4, 158 7" />
            </svg>
          </div>
        </div>

        <div className="num n1 card">
          <h4>+8</h4>
          <p>Projects</p>
        </div>
        <div className="num n2 card">
          <h4>95%</h4>
          <p>mAP@50 (Vision)</p>
        </div>

        <div className="skills card">
          <h3>Skills</h3>
          <div className="skill_group">
            {SKILLS.map((s) => (
              <div key={s} className="skill">
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
