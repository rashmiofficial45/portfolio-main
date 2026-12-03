import { FolderSync, GraduationCap, PencilRuler, type LucideIcon } from "lucide-react";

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
  icon: LucideIcon;
} & (
  | { highlights: string[]; caseStudy?: never }
  | { caseStudy: CaseStudyEntry[]; highlights?: never }
);

export const projects: Project[] = [
  {
    title: "Learning platform",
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
      {
        question: "Lighthouse test plan",
        answer: "I switched ReactPlayer from a direct import to lazy loading on video lessons. To measure the impact, I’d audit the same enrolled lesson on both builds with the same mobile Lighthouse settings and a cold cache. I’d compare the median Performance score, LCP, and Total Blocking Time across three runs per build.",
      },
    ],
    technologies: ["Next.js", "TypeScript", "Sanity", "Clerk", "Stripe", "Tailwind CSS"],
    github: "https://github.com/rashmiofficial45/LMS-Platform",
    live: "https://lms-platform-gamma-one.vercel.app/",
    icon: GraduationCap,
  },
  {
    title: "File Store",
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
    live: "https://file-storage-app-nine.vercel.app/",
    icon: FolderSync,
  },
  {
    title: "Drawing canvas",
    summary: "Collaborative whiteboard prototype",
    description: "A browser-based whiteboard for sketching and sharing ideas in drawing rooms.",
    highlights: [
      "Built freehand drawing, rectangles, and circles on an HTML canvas, with pan and zoom controls.",
      "Sent canvas updates through WebSockets so people in the same room could see new shapes.",
      "Stored room drawings in PostgreSQL so earlier shapes load when a room reopens.",
    ],
    technologies: ["Next.js", "TypeScript", "Canvas API", "Node.js", "WebSockets", "PostgreSQL"],
    github: "https://github.com/rashmiofficial45/Excalidraw-app",
    icon: PencilRuler,
  },
];
