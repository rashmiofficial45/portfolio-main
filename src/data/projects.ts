import { FolderSync, GraduationCap, PencilRuler, type LucideIcon } from "lucide-react";

type Project = {
  title: string;
  summary: string;
  date?: { value: string; label: string };
  description: string;
  highlights: string[];
  technologies: string[];
  github: string;
  live?: string;
  icon: LucideIcon;
};

export const projects: Project[] = [
  {
    title: "Learning platform",
    summary: "Course publishing for creators",
    date: { value: "2025-03", label: "March 2025" },
    description: "A course platform with an admin dashboard that lets creators publish and manage lessons without editing code.",
    highlights: [
      "Connected a Sanity CMS to the Next.js site so course updates appear on the learner-facing pages.",
      "Protected the admin dashboard with Clerk sign-in and role-based access.",
      "Improved the Lighthouse score by 25% through lazy loading and reusable components.",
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
    description: "A shared workspace where teams can upload, find, and manage files. Changes sync across active sessions.",
    highlights: [
      "Used Convex subscriptions to keep the file list up to date without a refresh.",
      "Used Clerk organization roles to control who can access and manage workspace files.",
      "Added search, favorites, and trash recovery, with scheduled cleanup for discarded files.",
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
