import { BrainCircuit, FolderSync, GraduationCap, NotebookPen, type LucideIcon } from "lucide-react";
import { performanceStudiesPath } from "./performance-studies";

type CaseStudyEntry = {
  question: string;
  answer: string;
};

type Project = {
  title: string;
  summary: string;
  date?: { value: string; label: string };
  description: string;
  technologies: string[];
  github: string;
  live?: string;
  liveLabel?: string;
  caseStudyLink?: { href: string; label: string };
  icon: LucideIcon;
} & (
  | { highlights: string[]; caseStudy?: never }
  | { caseStudy: CaseStudyEntry[]; highlights?: never }
);

export const projects: Project[] = [
  {
    title: "WeHub",
    summary: "Course publishing for creators",
    date: { value: "2025-03", label: "March 2025" },
    description: "I built a Next.js learning platform where creators organize courses into modules and lessons in Sanity Studio. Learners can browse the public catalog, enroll in free or paid courses, watch video lessons, and track their progress from a personal dashboard.",
    caseStudy: [
      {
        question: "Problem",
        answer: "Creators needed to publish and update lessons without a code change or a new deployment. The app also needed to give learners access to just the courses they had enrolled in.",
      },
      {
        question: "Key decision",
        answer: "I separated the public catalog from lesson delivery. The server checks the learner’s Clerk identity and enrollment before loading a lesson. A signed Stripe webhook records paid enrollments after checkout.",
      },
    ],
    technologies: ["Next.js", "TypeScript", "Sanity", "Clerk", "Stripe", "Tailwind CSS"],
    github: "https://github.com/rashmiofficial45/LMS-Platform",
    live: "https://wehub.rashmiranjanparija.in/",
    icon: GraduationCap,
    caseStudyLink: { href: `${performanceStudiesPath}#wehub`, label: "Lighthouse case study" },
  },
  {
    title: "FileStore",
    summary: "Real-time file management for teams",
    date: { value: "2024-08", label: "August 2024" },
    description: "I built a file manager for personal and team workspaces. Users can upload images, PDFs, and CSVs, find files with search and filters, save favorites, and restore files from Trash before scheduled cleanup.",
    caseStudy: [
      {
        question: "Why build it?",
        answer: "Teams need to see each other’s file changes as they happen, while personal files and files from other organizations belong in separate workspaces.",
      },
      {
        question: "How does it stay in sync?",
        answer: "I used the active Clerk workspace to scope the Convex file subscription. The backend checks workspace access, and connected views update when someone uploads, trashes, or restores a file.",
      },
      {
        question: "How would I verify it?",
        answer: "I’d open two signed-in sessions in the same test workspace, then upload, trash, and restore a file before cleanup runs. Both sessions should reflect each change, while a third session in a different workspace should see none of them.",
      },
    ],
    technologies: ["Next.js", "Convex", "Clerk", "shadcn/ui"],
    github: "https://github.com/rashmiofficial45/file-storage-app",
    live: "https://files.rashmiranjanparija.in/",
    icon: FolderSync,
    caseStudyLink: { href: `${performanceStudiesPath}#filestore`, label: "Lighthouse case study" },
  },
  {
    title: "InfraMind",
    summary: "AI copilot for infrastructure incident investigation",
    date: { value: "2026-12", label: "December 2026" },
    description: "I built an IT support workspace that helps operators investigate incidents using runbooks and past resolutions. The copilot cites the exact passages behind its answers and flags gaps when it cannot find enough evidence.",
    highlights: [
      "Combined keyword and semantic search over runbooks and resolved incidents, applying access rules before ranking results.",
      "Deployed InfraMind on an Oracle Cloud VPS and ran Qwen through Ollama with a bounded queue for chat and document indexing.",
      "Replayed 50 synthetic incident questions on Oracle Cloud. Median completed-answer latency fell from 40.05 s to 22.53 s, and complete answers with the required sources rose from 38 of 42 to 42 of 42.",
    ],
    technologies: ["React", "TypeScript", "Express", "MongoDB", "Ollama", "Docker", "Oracle Cloud"],
    github: "https://github.com/rashmiofficial45/InfraMind",
    icon: BrainCircuit,
  },
  {
    title: "RayNote",
    summary: "Floating notes for macOS",
    description: "I built a macOS notebook for capturing ideas without switching apps. A global shortcut opens a floating editor, and notes are saved locally and searchable from the app.",
    highlights: [
      "Built an always-on-top macOS panel with global shortcuts for quick capture.",
      "Used Tiptap for rich-text editing with slash commands, checklists, and code blocks.",
      "Stored notes in SQLite and used FTS5 for full-text search.",
    ],
    technologies: ["Tauri", "Rust", "React", "TypeScript", "Tiptap", "SQLite"],
    github: "https://github.com/rashmiofficial45/rayNote",
    live: "https://raynote.rashmiranjanparija.in/",
    liveLabel: "Project website",
    caseStudyLink: { href: "/case-studies/raynote", label: "macOS performance case study" },
    icon: NotebookPen,
  },
];
