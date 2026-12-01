"use client";

import { useEffect, useState, type FormEvent } from "react";
import { PROFILE, PROJECTS, SKILLS, TIMELINE } from "../data";

type Go = (view: "classic", hash?: string) => void;

export function WorkPanel({ onSwitch }: { onSwitch: Go }) {
  return (
    <aside className="panel" aria-label="Projects">
      <p className="eyebrow">On the monitor</p>
      <h3>Projects</h3>
      <p>AI agents, RAG assistants, meeting intelligence, computer vision and full-stack apps.</p>
      <ul className="rows">
        {PROJECTS.map((p) => (
          <li key={p.id}>
            <a className="row" href={p.href} target="_blank" rel="noopener noreferrer">
              <span>
                {p.title}
                <small>{p.category}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
      <button type="button" className="pillbtn" style={{ marginTop: 18 }} onClick={() => onSwitch("classic", "projects")}>
        Open the classic portfolio →
      </button>
    </aside>
  );
}

export function AboutPanel({ onSwitch }: { onSwitch: Go }) {
  return (
    <aside className="panel" aria-label="About">
      <p className="eyebrow">From the bookshelf</p>
      <h3>About me</h3>
      <p>
        Hey, I&apos;m {PROFILE.shortName}! Based in {PROFILE.location}, studying Computer Science at CAS University and interning at Euroshub in
        Rawalpindi.
      </p>
      <p>
        I build AI agents, RAG assistants, computer-vision models and the full-stack apps around them — turning messy, repetitive processes into flows
        that run on their own.
      </p>
      <div className="chips">
        {SKILLS.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
        <a className="pillbtn" style={{ display: "inline-grid", placeItems: "center" }} href={`mailto:${PROFILE.email}?subject=Hello%20Moiz`}>
          Say hello
        </a>
        <button type="button" className="pillbtn" onClick={() => onSwitch("classic", "about")}>
          Full about page →
        </button>
      </div>
    </aside>
  );
}

export function ExperiencePanel({ onSwitch }: { onSwitch: Go }) {
  const work = TIMELINE.filter((e) => e.kind === "work");
  const edu = TIMELINE.filter((e) => e.kind === "education");
  return (
    <aside className="panel" aria-label="Experience">
      <p className="eyebrow">From the wall</p>
      <h3>Experience</h3>
      {work.map((e) => (
        <div key={e.place} className="tl" style={{ borderTop: 0, paddingTop: 0 }}>
          <b>{e.place}</b>
          <span>
            {e.date}
            {e.location ? ` · ${e.location}` : ""}
          </span>
          <p style={{ color: "#d0ff3e", marginTop: 8 }}>{e.title}</p>
          <ul className="pts">
            {e.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ))}
      {edu.map((e) => (
        <div key={e.title} className="tl">
          <b>{e.title}</b>
          <span>
            {e.place} · {e.date}
          </span>
        </div>
      ))}
      <button type="button" className="pillbtn" style={{ marginTop: 18 }} onClick={() => onSwitch("classic", "experience")}>
        See it in the classic page →
      </button>
    </aside>
  );
}

export function CallDialog({ onClose }: { onClose: () => void }) {
  return (
    <div className="call" role="dialog" aria-label="Book a call">
      <div className="av" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </div>
      <div className="who">
        <b>Fancy a chat?</b>
        <span>Free 30-min call</span>
      </div>
      <button
        type="button"
        className="yes"
        onClick={() => {
          window.location.href = `mailto:${PROFILE.email}?subject=Let%27s%20have%20a%20call&body=Hi%20Moiz%2C%20I%27d%20like%20to%20book%20a%2030-minute%20call.`;
        }}
      >
        Book
      </button>
      <button type="button" className="no" onClick={onClose} aria-label="Close">
        ✕
      </button>
    </div>
  );
}

type Task = { id: number; text: string; done: boolean };

export function TasksPanel({ onClose }: { onClose: () => void }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("room_tasks");
      setTasks(raw ? (JSON.parse(raw) as Task[]) : [{ id: 1, text: "Ship something great today", done: false }]);
    } catch {
      /* ignore */
    }
  }, []);

  const save = (next: Task[]) => {
    setTasks(next);
    try {
      localStorage.setItem("room_tasks", JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    save([{ id: Date.now(), text: t, done: false }, ...tasks]);
    setText("");
  };

  return (
    <div className="tasks" role="dialog" aria-label="To-do notebook">
      <button type="button" className="close" onClick={onClose} aria-label="Close notebook">
        ✕
      </button>
      <form onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a new task…" aria-label="New task" autoComplete="off" />
        <button type="submit" className="add" aria-label="Add task">
          +
        </button>
      </form>
      <ul>
        {tasks.length === 0 && <li className="empty">Nothing to do. Suspicious…</li>}
        {tasks.map((t) => (
          <li key={t.id} className={t.done ? "done" : ""}>
            <button type="button" onClick={() => save(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} aria-label={t.done ? "Mark as not done" : "Mark as done"}>
              {t.done ? "☑" : "☐"}
            </button>
            <span>{t.text}</span>
            <button type="button" className="del" onClick={() => save(tasks.filter((x) => x.id !== t.id))} aria-label="Delete task">
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
