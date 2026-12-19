import { BrainCircuit, FolderSync, GraduationCap, NotebookPen, type LucideIcon } from "lucide-react";
import { fileStoreBenchmark, performanceStudiesPath, wehubBenchmark } from "./performance-studies";
import rayNoteEvidence from "../../public/case-studies/raynote/benchmark-evidence.json";

type Project = {
  title: string;
  summary: string;
  date?: { value: string; label: string };
  description: string;
  technologies: string[];
  github: string;
  live?: string;
  evidence?: { href: string; label: string };
  icon: LucideIcon;
  caseStudy: { question: string; answer: string; source?: { href: string; label: string } }[];
};

const [, , wehubBefore, wehubAfter] = wehubBenchmark[0];
const [, , , , fileBefore, fileAfter] = fileStoreBenchmark[0];
const { search } = rayNoteEvidence;
const [letter, , , word] = search.timingsMs;

export const projects: Project[] = [
  {
    title: "WeHub",
    summary: "Course publishing for creators",
    date: { value: "2025-03", label: "March 2025" },
    description: "I built WeHub so creators can publish a lesson without waiting for a developer. Learners can preview a course, enroll and resume from their last lesson.",
    caseStudy: [
      {
        question: "Public access",
        answer: "I removed a sign-in redirect and streamed the catalog so visitors could browse sooner. I deferred the video player until the first click, trading a shorter initial load for a delay before playback.",
      },
      {
        question: "Enrollment",
        answer: "The server checks Clerk identity and enrollment before opening the classroom. For paid courses, a signed Stripe webhook records the enrollment. The demo uses Stripe Sandbox.",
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
    title: "FileStore",
    summary: "Shared files and 30-day recovery",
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
    title: "InfraMind",
    summary: "Ask questions across PDFs and check the sources",
    date: { value: "2026-12", label: "December 2026" },
    description: "I built InfraMind to help people compare reports and check an answer against the original page. Sign in to organize PDFs by project, or try the guest demo with sample runbooks.",
    caseStudy: [
      {
        question: "Source review",
        answer: "I combined keyword and semantic search so readers can ask about one file or an entire collection. Each citation opens the matching passage and page. When the evidence is incomplete, the app can give a partial answer or decline.",
      },
      {
        question: "Early benchmark",
        answer: "I compared two early builds on 50 questions across 12 synthetic PDFs. Coverage of required facts and sources rose from 38/42 to 42/42. Both builds declined the eight unanswerable questions. One answer still included an unrelated table.",
      },
      {
        question: "Response time",
        answer: "I capped the prompt cache and shortened the prompt that selects evidence. In that Oracle Cloud test, median time per completed answer fell from 40.05 s to 22.53 s. The medians cover 39 and 42 answers respectively, excluding three initial errors and all declines.",
      },
      {
        question: "New questions",
        answer: "In a later test, 16 of 24 unfamiliar questions passed on the first attempt. Tables and cross-document comparisons still need checking against the original pages.",
        source: {
          href: "https://github.com/rashmiofficial45/InfraMind/blob/950b23269ff52294b1123de6dc89aa5268d76255/README.md#evidence-and-limits",
          label: "Version 3.1 results",
        },
      },
    ],
    technologies: ["React", "TypeScript", "Express", "MongoDB", "Ollama", "Docker", "Oracle Cloud"],
    github: "https://github.com/rashmiofficial45/InfraMind",
    live: "https://inframind.rashmiranjanparija.in/#explore",
    icon: BrainCircuit,
    evidence: {
      href: "https://github.com/rashmiofficial45/InfraMind/blob/950b23269ff52294b1123de6dc89aa5268d76255/docs/releases/v0.1.0/README.md#evaluation-and-release-notes",
      label: "Benchmark and limits",
    },
  },
  {
    title: "RayNote",
    summary: "Floating notes for macOS",
    description: "I built a floating notebook for macOS so I could capture an idea without switching apps. A global shortcut opens the editor. Notes and search stay on the Mac, even offline.",
    caseStudy: [
      {
        question: "Search delay",
        answer: "A single letter could trigger a search across every note. I used cached titles for single-letter searches and kept SQLite full-text search for longer queries.",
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
