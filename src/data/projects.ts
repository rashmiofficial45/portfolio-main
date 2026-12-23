import { BrainCircuit, FolderSync, GraduationCap, NotebookPen, type LucideIcon } from "lucide-react";
import { infraMindDemo, infraMindPath, infraMindRepository, infraMindStudy } from "./inframind";
import { fileStoreBenchmark, performanceStudiesPath, wehubBenchmark } from "./performance-studies";
import rayNoteEvidence from "../../public/case-studies/raynote/benchmark-evidence.json";

type Project = {
  title: string;
  summary: string;
  result: string;
  date?: { value: string; label: string };
  description: string;
  technologies: string[];
  github: string;
  live?: string;
  evidence?: { href: string; label: string };
  icon: LucideIcon;
  caseStudy: { question: string; answer: string; source?: { href: string; label: string } }[];
};

// Card metrics depend on the first benchmark row in each study. Check the route and device when reordering rows.
const [, , wehubBefore, wehubAfter] = wehubBenchmark[0];
const [, , , , fileBefore, fileAfter] = fileStoreBenchmark[0];
const { search } = rayNoteEvidence;
// These samples represent different query lengths. Keep their order aligned with the archived search trials.
const [letter, , , word] = search.timingsMs;
const { questions, typing } = infraMindStudy;

export const projects: Project[] = [
  {
    title: "InfraMind",
    summary: "Compare PDFs, trace calculations and verify citations",
    result: `Staging · ${questions.before.passes} → ${questions.after.passes} of ${questions.count} questions passed across five synthetic PDFs`,
    date: { value: "2026-12", label: "December 2026" },
    description: "I built InfraMind to help people compare reports and check an answer against the original page. The guest demo uses sample documents. Signed-in users can organize their own PDFs by project.",
    caseStudy: [
      {
        question: "PDF answers",
        answer: "I combined keyword and semantic search to find the right page. For questions about quarterly changes, I matched the product and periods to table cells so the app can show the calculation alongside its source.",
      },
      {
        question: "Answer quality",
        answer: `On ${questions.count} new questions about five synthetic PDFs, passes rose from ${questions.before.passes} to ${questions.after.passes}. Median wait time on staging fell from ${questions.before.median} s to ${questions.after.median} s.`,
      },
      {
        question: "Chat performance",
        answer: `I stopped React from rendering completed answers again on each keystroke. In a local typing test, median browser work for ten characters fell from ${typing.before} ms to ${typing.after} ms.`,
      },
    ],
    technologies: ["React", "TypeScript", "Express", "MongoDB", "Ollama", "Docker", "Oracle Cloud"],
    github: infraMindRepository,
    live: infraMindDemo,
    icon: BrainCircuit,
    evidence: { href: infraMindPath, label: "RAG case study" },
  },
  {
    title: "FileStore",
    summary: "Real-time file sharing and 30-day recovery",
    result: `Mobile Lighthouse · Empty signed-in dashboard LCP ${(fileBefore / 1000).toFixed(2)} s → ${(fileAfter / 1000).toFixed(2)} s`,
    date: { value: "2024-08", label: "August 2024" },
    description: "I built FileStore so teams can share files and recover accidental deletions. Try moving a sample file to Trash and restoring it. Sign in to upload your own files.",
    caseStudy: [
      {
        question: "Live updates",
        answer: "I rendered the first file list on the server, then subscribed to changes through Convex. If the server takes too long, the subscription loads the list. The backend checks workspace membership before serving files.",
      },
      {
        question: "Sync and access",
        answer: "I tested three local browser sessions. An admin saw an upload and deletion without refreshing. When the admin restored the file, it reappeared for the owner. A user in another workspace could neither see nor download it.",
      },
      {
        question: "Mobile result",
        answer: `Median Largest Contentful Paint fell from ${(fileBefore / 1000).toFixed(2)} s to ${(fileAfter / 1000).toFixed(2)} s in three Lighthouse runs per version on an empty, signed-in dashboard.`,
      },
    ],
    technologies: ["Next.js", "TypeScript", "Convex", "Clerk", "shadcn/ui"],
    github: "https://github.com/rashmiofficial45/file-storage-app",
    live: "https://files.rashmiranjanparija.in/#workspace",
    icon: FolderSync,
    evidence: { href: `${performanceStudiesPath}#filestore`, label: "Lighthouse case study" },
  },
  {
    title: "WeHub",
    summary: "Course publishing, enrollment and lesson progress",
    result: `Mobile Lighthouse · Median homepage score ${wehubBefore} → ${wehubAfter}`,
    date: { value: "2025-03", label: "March 2025" },
    description: "I built WeHub so creators can publish a lesson without waiting for a developer. Learners can preview a course, enroll and continue with the first unfinished lesson.",
    caseStudy: [
      {
        question: "Public access",
        answer: "I removed a sign-in redirect and streamed the catalog so visitors could browse sooner. I deferred the video player until the first click, trading a shorter initial load for a delay before playback.",
      },
      {
        question: "Enrollment",
        answer: "The server checks Clerk identity and enrollment before opening the classroom. Paid enrollment depends on a verified Stripe event. I tested fulfillment locally with simulated events, separately from the public catalog.",
      },
      {
        question: "Mobile result",
        answer: `The public homepage improved from ${wehubBefore} to ${wehubAfter} in Lighthouse performance, comparing three-run medians for signed-out visitors.`,
      },
    ],
    technologies: ["Next.js", "TypeScript", "Sanity", "Clerk", "Stripe", "Tailwind CSS"],
    github: "https://github.com/rashmiofficial45/WeHub",
    live: "https://wehub.rashmiranjanparija.in/#course-preview",
    icon: GraduationCap,
    evidence: { href: `${performanceStudiesPath}#wehub`, label: "Lighthouse case study" },
  },
  {
    title: "RayNote",
    summary: "Floating notes and offline search for macOS",
    result: `Local SQLite · “${letter.query}” across ${search.notes} notes took ${letter.before.toLocaleString("en-US")} → ${letter.after} ms`,
    description: "I built a floating notebook for macOS so I could capture an idea without switching apps. A global shortcut opens the editor. Notes and search stay on the Mac, even offline.",
    caseStudy: [
      {
        question: "Search delay",
        answer: "A single letter could trigger a search across every note. I used cached titles and previews for single-letter searches and kept SQLite full-text search for longer queries.",
      },
      {
        question: "Database result",
        answer: `Across ${search.notes} notes, the query “${letter.query}” went from ${letter.before.toLocaleString("en-US")} ms to ${letter.after} ms. This measured database work only.`,
      },
      {
        question: "Trade-off",
        answer: `Short searches miss matches deep in a note. The word “${word.query}” also took longer, rising from ${word.before} ms to ${word.after} ms.`,
      },
    ],
    technologies: ["Tauri", "Rust", "React", "TypeScript", "Tiptap", "SQLite"],
    github: "https://github.com/rashmiofficial45/RayNote",
    live: "https://raynote.rashmiranjanparija.in/#preview",
    icon: NotebookPen,
    evidence: { href: "/case-studies/raynote", label: "macOS case study" },
  },
];
