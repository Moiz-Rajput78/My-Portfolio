/**
 * Single source of truth for portfolio content.
 * All projects, links, skills and education entries are carried over
 * unchanged from the original app/page.tsx.
 */

export const PROFILE = {
  name: "Abdul Moiz",
  shortName: "Moiz",
  brand: "Moiz Rajput",
  title: "AI Automation & Full-Stack Developer",
  tagline:
    "I build intelligent AI-powered systems, automate workflows, develop modern web applications, and create solutions that solve real-world problems.",
  location: "Pakistan",
  email: "moiz29943@gmail.com",
  github: "https://github.com/Moiz-Rajput78",
  linkedin: "https://www.linkedin.com/in/moiz-rajput-4a84a0429/",
  photo: "/images/Pic.png",
  logo: "/images/mr-logo.png",
  site: "https://moizrajput.vercel.app",
} as const;

/** FormSubmit endpoint — messages from the contact form are delivered to PROFILE.email. */
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;

export const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
] as const;

/* ------------------------------------------------------------------ */
/* About — service cards                                               */
/* ------------------------------------------------------------------ */

export type ServiceIcon = "ai" | "agent" | "web" | "support";

export const SERVICES: { title: string; desc: string; icon: ServiceIcon; colors: [string, string] }[] = [
  {
    title: "AI Automation",
    desc: "Automating business workflows so repetitive work runs on its own.",
    icon: "ai",
    colors: ["#22d3ee", "#3b82f6"],
  },
  {
    title: "AI Agents & Integrations",
    desc: "LLM agents, RAG assistants and AI features inside real products.",
    icon: "agent",
    colors: ["#a855f7", "#22d3ee"],
  },
  {
    title: "Full-Stack Web Development",
    desc: "Frontend and backend apps with Next.js, TypeScript, Flask and Express.",
    icon: "web",
    colors: ["#3b82f6", "#a855f7"],
  },
  {
    title: "Customer & Technical Support",
    desc: "Clear communication, issue resolution and support workflows.",
    icon: "support",
    colors: ["#d946ef", "#3b82f6"],
  },
];

/* ------------------------------------------------------------------ */
/* Experience + education timeline                                     */
/* ------------------------------------------------------------------ */

export type TimelineEntry = {
  kind: "work" | "education";
  title: string;
  place: string;
  date: string;
  color: string;
  points: string[];
  current?: boolean;
};

export const TIMELINE: TimelineEntry[] = [
  {
    kind: "work",
    title: "AI Automation, Web Development & Customer Support",
    place: "Software House",
    date: "Present",
    color: "#22d3ee",
    current: true,
    points: [
      "Building AI automations for business workflows and integrating AI models and agents into applications.",
      "Developing frontend interfaces and backend services for web applications.",
      "Communicating with customers, providing technical support and resolving issues.",
      "Managing support workflows end to end and turning requirements into working features.",
    ],
  },
  {
    kind: "education",
    title: "Bachelor of Science in Computer Science",
    place: "CAS University • UoG • Currently Studying",
    date: "2026 — Present",
    color: "#a855f7",
    current: true,
    points: ["Focused on AI, full-stack development and computer vision."],
  },
  {
    kind: "education",
    title: "Intermediate • Pre-Engineering",
    place: "KIPS College",
    date: "2021 — 2023",
    color: "#3b82f6",
    points: ["Pre-engineering foundation with mathematics and physics."],
  },
  {
    kind: "education",
    title: "Matriculation • Computer Science",
    place: "ASF Public School",
    date: "2019 — 2021",
    color: "#6366f1",
    points: ["Early focus on programming and CS fundamentals."],
  },
];

/* ------------------------------------------------------------------ */
/* Tech balls — ids refer to components/techIcons.ts. Every item comes */
/* from the skills list or a project's tech stack.                     */
/* ------------------------------------------------------------------ */

export const TECH_BALLS = [
  "python",
  "javascript",
  "typescript",
  "html",
  "css",
  "nextjs",
  "react",
  "tailwind",
  "flask",
  "express",
  "fastapi",
  "sqlite",
  "prisma",
  "git",
  "github",
  "pytorch",
  "opencv",
  "pandas",
  "huggingface",
  "ollama",
] as const;

export const HERO_STATS = [
  { value: "8+", label: "Projects" },
  { value: "95.32%", label: "mAP@50" },
  { value: "2026", label: "Available" },
] as const;

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export type ProjectFilter = "AI" | "Full-Stack" | "CV";

export type ProjectVisual =
  | "agent"
  | "rag"
  | "meeting"
  | "vision"
  | "analytics"
  | "expense"
  | "todo"
  | "auth";

export type Project = {
  id: string;
  no: string;
  title: string;
  category: string;
  badge: string;
  linkType: "Live Demo" | "GitHub";
  href: string;
  desc: string;
  highlight: string;
  tech: string[];
  filter: ProjectFilter[];
  visual: ProjectVisual;
  accent: [string, string];
  /** Optional real screenshot in /public. */
  image?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "ai-task-bot",
    no: "01",
    title: "AI Task Bot",
    category: "AI & Full-Stack Application",
    badge: "FEATURED",
    linkType: "Live Demo",
    href: "https://rexy-ai-agent.vercel.app/",
    desc: "An AI-powered task and team management system that combines natural-language AI operations with a modern project management dashboard.",
    highlight:
      "Manage people, departments, skills, projects and tasks while using AI to create, update, assign and manage work through natural-language commands.",
    tech: ["Next.js", "TypeScript", "Node.js", "Express.js", "Prisma", "SQLite", "AI"],
    filter: ["AI", "Full-Stack"],
    visual: "agent",
    accent: ["#22d3ee", "#3b82f6"],
    image: "/images/projects/ai-task-bot.webp",
  },
  {
    id: "docmind",
    no: "02",
    title: "DocMind — RAG Knowledge Assistant",
    category: "AI / RAG Application",
    badge: "NEW",
    linkType: "Live Demo",
    href: "https://rexy-docmind.streamlit.app/",
    desc: "An AI-powered knowledge assistant that allows users to upload documents, build a searchable knowledge base and ask questions using Retrieval-Augmented Generation.",
    highlight:
      "Combines document ingestion, configurable chunking, local embeddings, ChromaDB, semantic and hybrid retrieval, BM25, reranking, citations and AI-generated answers in a modern knowledge-management interface.",
    tech: ["Python", "Streamlit", "RAG", "ChromaDB", "BM25", "Embeddings", "Ollama Cloud"],
    filter: ["AI"],
    visual: "rag",
    accent: ["#a855f7", "#6366f1"],
  },
  {
    id: "meeting-intelligence",
    no: "03",
    title: "Meeting Intelligence",
    category: "AI / Full-Stack Application",
    badge: "NEW",
    linkType: "Live Demo",
    href: "https://euroshub-ai-meeting.vercel.app/",
    desc: "A full-stack AI meeting intelligence platform that processes recorded audio and video meetings, generates timestamped transcripts, detects speakers and creates structured AI-powered meeting notes.",
    highlight:
      "Includes cloud transcription, speaker diarization, searchable transcripts, speaker renaming, summaries, action items, key decisions, discussion points, important dates, open issues and export support.",
    tech: ["React", "TypeScript", "Tailwind CSS", "FastAPI", "Python", "Cloudflare AI", "Deepgram", "Ollama Cloud"],
    filter: ["AI", "Full-Stack"],
    visual: "meeting",
    accent: ["#38bdf8", "#a855f7"],
  },
  {
    id: "fruit-detection",
    no: "04",
    title: "Fruit Detection Using Faster R-CNN",
    category: "Computer Vision / Machine Learning",
    badge: "",
    linkType: "GitHub",
    href: "https://github.com/Moiz-Rajput78/fruit-detection-fasterrcnn",
    desc: "A computer-vision object detection system built with Faster R-CNN and ResNet-50 FPN to detect, classify, localize and count apples, bananas and oranges.",
    highlight:
      "Achieved 95.32% validation mAP@50 and 80.00% test mAP@50, with additional robustness testing and external-image evaluation.",
    tech: ["Python", "PyTorch", "Faster R-CNN", "ResNet-50 FPN", "OpenCV"],
    filter: ["CV"],
    visual: "vision",
    accent: ["#f472b6", "#a855f7"],
  },
  {
    id: "ai-data-analyst",
    no: "05",
    title: "AI Data Analyst Agent",
    category: "AI / Data Analytics",
    badge: "",
    linkType: "GitHub",
    href: "https://github.com/Moiz-Rajput78/AI-Data-Analyst",
    desc: "An agentic AI data analysis system that allows users to ask natural-language questions about CSV data and receive grounded, evidence-based analytical insights.",
    highlight:
      "Uses Qwen through Hugging Face as the analytical orchestrator, dynamically selects tools for Pandas computations, statistical analysis and chart generation, and validates results before producing structured answers.",
    tech: ["Python", "Pandas", "Qwen", "Hugging Face", "Agentic AI", "Data Analytics"],
    filter: ["AI"],
    visual: "analytics",
    accent: ["#2dd4bf", "#22d3ee"],
  },
  {
    id: "expense-tracker",
    no: "06",
    title: "Expense Tracker",
    category: "Web Application",
    badge: "",
    linkType: "GitHub",
    href: "https://github.com/Moiz-Rajput78/Expense-tracker",
    desc: "A complete expense management application that allows users to add, edit, delete and filter expenses.",
    highlight: "Clean CRUD with filters, SQLite persistence and Tailwind UI.",
    tech: ["Python", "Flask", "SQLite", "Tailwind"],
    filter: ["Full-Stack"],
    visual: "expense",
    accent: ["#3b82f6", "#22d3ee"],
  },
  {
    id: "todo-app",
    no: "07",
    title: "Todo Application",
    category: "Web Application",
    badge: "",
    linkType: "GitHub",
    // NOTE: the trailing "." is part of the real repository name — do not remove.
    href: "https://github.com/Moiz-Rajput78/ToDo-Application.",
    desc: "A task management application where users can create, complete and delete their daily tasks.",
    highlight: "Minimal task flow focused on speed and clarity.",
    tech: ["Python", "Flask", "SQLite"],
    filter: ["Full-Stack"],
    visual: "todo",
    accent: ["#6366f1", "#3b82f6"],
  },
  {
    id: "auth-system",
    no: "08",
    title: "Authentication System",
    category: "Authentication",
    badge: "",
    linkType: "GitHub",
    href: "https://github.com/Moiz-Rajput78/flask-auth-lite",
    desc: "A login and registration system with secure user authentication and database integration.",
    highlight: "Secure session handling with hashed passwords and SQLite integration.",
    tech: ["Python", "Flask", "SQLite"],
    filter: ["Full-Stack"],
    visual: "auth",
    accent: ["#a855f7", "#22d3ee"],
  },
];

export const PROJECT_FILTERS = ["All", "AI", "Full-Stack", "CV"] as const;

/* ------------------------------------------------------------------ */
/* Skills — grouped; every item exists in the original portfolio or    */
/* was supplied explicitly by the owner.                               */
/* ------------------------------------------------------------------ */

export type SkillGroup = {
  key: string;
  title: string;
  color: string;
  items: { code: string; name: string; sub: string }[];
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    key: "programming",
    title: "Programming",
    color: "#22d3ee",
    items: [
      { code: "PY", name: "Python", sub: "Programming Language" },
      { code: "JS", name: "JavaScript", sub: "Programming" },
      { code: "TS", name: "TypeScript", sub: "Typed JavaScript" },
    ],
  },
  {
    key: "frontend",
    title: "Frontend",
    color: "#38bdf8",
    items: [
      { code: "HT", name: "HTML", sub: "Web Structure" },
      { code: "CS", name: "CSS", sub: "Web Styling" },
      { code: "NX", name: "Next.js", sub: "React Framework" },
    ],
  },
  {
    key: "backend",
    title: "Backend",
    color: "#3b82f6",
    items: [
      { code: "FL", name: "Flask", sub: "Web Framework" },
      { code: "EX", name: "Express.js", sub: "Backend" },
    ],
  },
  {
    key: "data",
    title: "Database & Tools",
    color: "#6366f1",
    items: [
      { code: "DB", name: "SQLite", sub: "Database" },
      { code: "PR", name: "Prisma", sub: "ORM" },
      { code: "GI", name: "Git", sub: "Version Control" },
      { code: "GH", name: "GitHub", sub: "Code Hosting" },
    ],
  },
  {
    key: "ai",
    title: "AI & Automation",
    color: "#a855f7",
    items: [
      { code: "AI", name: "AI Integration", sub: "LLMs & RAG" },
      { code: "AP", name: "AI Applications", sub: "AI-powered products" },
      { code: "AG", name: "AI Agents", sub: "Agentic workflows" },
      { code: "WF", name: "Workflow Automation", sub: "Business processes" },
      { code: "CV", name: "Computer Vision", sub: "OpenCV / PyTorch" },
    ],
  },
  {
    key: "support",
    title: "Customer Support",
    color: "#d946ef",
    items: [
      { code: "CC", name: "Customer Communication", sub: "Clear & responsive" },
      { code: "TP", name: "Technical Support", sub: "Hands-on help" },
      { code: "IR", name: "Issue Resolution", sub: "Diagnose & fix" },
      { code: "SW", name: "Support Workflow Management", sub: "Process & follow-up" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const ABOUT_HIGHLIGHTS = [
  { k: "01", t: "Problem Solving", d: "I break complex problems into simple flows." },
  { k: "02", t: "Clean Code", d: "Readable, maintainable, production-ready." },
  { k: "03", t: "AI & Automation", d: "RAG, agents and vision to reduce manual work." },
  { k: "04", t: "Full-Stack Development", d: "Frontend, backend and data — end to end." },
  { k: "05", t: "Real-World Solutions", d: "Practical tools that people actually use." },
] as const;

/* ------------------------------------------------------------------ */
/* Education (unchanged)                                               */
/* ------------------------------------------------------------------ */

export const EDUCATION = [
  {
    year: "2026 — Present",
    title: "Bachelor of Science in Computer Science",
    place: "CAS University • UoG • Currently Studying",
    desc: "Focused on AI, full-stack development and computer vision.",
    active: true,
  },
  {
    year: "2021 — 2023",
    title: "Intermediate • Pre-Engineering",
    place: "KIPS College",
    desc: "Pre-engineering foundation with mathematics and physics.",
    active: false,
  },
  {
    year: "2019 — 2021",
    title: "Matriculation • Computer Science",
    place: "ASF Public School",
    desc: "Early focus on programming and CS fundamentals.",
    active: false,
  },
] as const;
