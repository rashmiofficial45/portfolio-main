import { BrainCircuit, FolderSync, GraduationCap, NotebookPen, type LucideIcon } from "lucide-react";
import { infraMindDemo, infraMindPath, infraMindRepository, infraMindStudy } from "./inframind";
import { fileStoreBenchmark, performanceStudiesPath, wehubBenchmark } from "./performance-studies";
import rayNoteEvidence from "../../public/case-studies/raynote/benchmark-evidence.json";

type Project = {
  title: string;
  summary: string;
  date?: { value: string; label: string };
  description: string;
  // Describe how each tool contributes to this project in the expanded card.
  technologies: { name: string; role: string }[];
  github: string;
  live?: string;
  evidence?: { href: string; label: string };
  icon: LucideIcon;
  caseStudy: { question: string; answer: string; source?: { href: string; label: string } }[];
};

// Expanded case studies depend on the first benchmark row in each study. Check the route and device when reordering rows.
const [, , wehubBefore, wehubAfter] = wehubBenchmark[0];
const [, , , , fileBefore, fileAfter] = fileStoreBenchmark[0];
const { search } = rayNoteEvidence;
// These samples represent different query lengths. Keep their order aligned with the archived search trials.
const [letter, , , word] = search.timingsMs;
const { questions, typing } = infraMindStudy;

export const projects: Project[] = [
  {
    title: "InfraMind",
    summary: "Answers questions about PDFs and cites the source page.",
    date: { value: "2026-12", label: "December 2026" },
    description: "An AI answer about a report is only useful if you can check it. I built InfraMind to find the relevant passages first, answer from them, and link each claim to the page it came from. For calculations, readers can see the figures and the formula. It runs on self-hosted models.",
    caseStudy: [
      {
        question: "PDF answers",
        answer: "I combined keyword and semantic search to find the right page. Language models can get arithmetic wrong, so tested TypeScript handles supported table calculations. It matches the product and periods to exact cells and shows the formula beside its source.",
      },
      {
        question: "Answer quality",
        answer: `On ${questions.count} new questions about five synthetic PDFs, passes rose from ${questions.before.passes} to ${questions.after.passes}. Median wait on staging fell from ${questions.before.median} s to ${questions.after.median} s. The case study publishes the grade and timing for every question, including the failures.`,
      },
      {
        question: "Chat performance",
        answer: `Typing slowed down because React rendered every completed answer again on each keystroke. I memoized those answers. In a local test, median browser work for ten characters fell from ${typing.before} ms to ${typing.after} ms.`,
      },
    ],
    technologies: [
      { name: "React", role: "Renders the conversation and lets readers open cited pages." },
      { name: "TypeScript", role: "Defines the data shared by chat messages, answers and citations." },
      { name: "Express", role: "Handles PDF uploads and streams answers to the browser." },
      { name: "MongoDB", role: "Stores documents, search vectors and conversation history." },
      { name: "Ollama", role: "Runs the models that embed text for search and generate answers." },
      { name: "Docker", role: "Packages the application and runs its services with Compose." },
      { name: "Oracle Cloud", role: "Hosts the application and model services on a virtual machine." },
    ],
    github: infraMindRepository,
    live: infraMindDemo,
    icon: BrainCircuit,
    evidence: { href: infraMindPath, label: "RAG case study" },
  },
  {
    title: "FileStore",
    summary: "Team file sharing with live updates and 30-day recovery.",
    date: { value: "2024-08", label: "August 2024" },
    description: "Shared folders go wrong when people see old files or delete the wrong one. I built FileStore so teammates see changes without refreshing and can restore deleted files for 30 days. The sample workspace lets visitors try recovery as a file owner or team admin.",
    caseStudy: [
      {
        question: "Live updates",
        answer: "I rendered the first file list on the server so the dashboard has content sooner, then subscribed to changes through Convex. If the server takes too long, the subscription loads the list. The backend checks workspace membership every time it serves a file.",
      },
      {
        question: "Sync and access",
        answer: "I tested three local browser sessions at once. An admin saw an upload and a deletion without refreshing, and the restored file reappeared for its owner. A user in another workspace could neither see nor download it. Backend tests cover the same access rules.",
      },
      {
        question: "Mobile result",
        answer: `Median Largest Contentful Paint fell from ${(fileBefore / 1000).toFixed(2)} s to ${(fileAfter / 1000).toFixed(2)} s in three Lighthouse runs per version on an empty, signed-in dashboard.`,
      },
    ],
    technologies: [
      { name: "Next.js", role: "Loads the first file list on the server for the signed-in workspace." },
      { name: "React", role: "Updates the file browser and Trash as workspace data changes." },
      { name: "TypeScript", role: "Checks file records and arguments passed to Convex functions." },
      { name: "Convex", role: "Stores files, checks workspace access and pushes changes to open sessions." },
      { name: "Clerk", role: "Identifies the signed-in user and their active organization." },
      { name: "shadcn/ui", role: "Provides the menus and dialogs for file actions." },
    ],
    github: "https://github.com/rashmiofficial45/file-storage-app",
    live: "https://files.rashmiranjanparija.in/#workspace",
    icon: FolderSync,
    evidence: { href: `${performanceStudiesPath}#filestore`, label: "Lighthouse case study" },
  },
  {
    title: "WeHub",
    summary: "Course publishing, enrollment and lesson progress.",
    date: { value: "2025-03", label: "March 2025" },
    description: "I built WeHub so creators can publish and update courses without a developer. Learners can preview a lesson, enroll and return to the first lesson they haven’t finished. The server decides the price and who can open a classroom.",
    caseStudy: [
      {
        question: "Public access",
        answer: "Visitors were waiting on a sign-in redirect just to browse. I removed it and streamed the catalog as it loaded. I also deferred the video player until the first click, trading a shorter initial load for a delay before playback.",
      },
      {
        question: "Enrollment",
        answer: "The server checks Clerk identity and enrollment before opening the classroom. Paid access needs a verified Stripe event, and a repeated event still grants one enrollment. I tested duplicate, failed and forged events locally with simulated data.",
      },
      {
        question: "Mobile result",
        answer: `The public homepage improved from ${wehubBefore} to ${wehubAfter} in Lighthouse performance, comparing three-run medians for signed-out visitors.`,
      },
    ],
    technologies: [
      { name: "Next.js", role: "Streams the public catalog and checks access to classroom pages on the server." },
      { name: "TypeScript", role: "Checks the course and lesson data used by the classroom." },
      { name: "Sanity", role: "Lets creators organize courses into modules and edit lessons in Studio." },
      { name: "Clerk", role: "Identifies the learner before the server checks enrollment." },
      { name: "Stripe", role: "Handles checkout and sends the payment event that the server verifies before granting access." },
      { name: "Tailwind CSS", role: "Adapts the course catalog and lesson layout to smaller screens." },
    ],
    github: "https://github.com/rashmiofficial45/WeHub",
    live: "https://wehub.rashmiranjanparija.in/#course-preview",
    icon: GraduationCap,
    evidence: { href: `${performanceStudiesPath}#wehub`, label: "Lighthouse case study" },
  },
  {
    title: "RayNote",
    summary: "Floating notes with offline search for macOS.",
    date: { value: "2026-10", label: "October 2026" },
    description: "Switching apps to write something down breaks concentration. I built RayNote so a global shortcut opens a note above the current window. Notes stay on the Mac, so writing and searching work offline.",
    caseStudy: [
      {
        question: "Search delay",
        answer: "Typing one letter could search the text of every note and hold up the database. In the benchmarked build, one- and two-letter searches use cached titles and previews, while longer queries keep SQLite full-text search.",
      },
      {
        question: "Database result",
        answer: `Across ${search.notes} notes, the query “${letter.query}” went from ${letter.before.toLocaleString("en-US")} ms to ${letter.after} ms. This measured database work only.`,
      },
      {
        question: "Trade-off",
        answer: `I accepted two costs for a faster first keystroke. Short searches miss matches deep in a note. The word “${word.query}” also took longer, rising from ${word.before} ms to ${word.after} ms.`,
      },
    ],
    technologies: [
      { name: "Tauri", role: "Connects the web interface to the macOS window and global shortcut." },
      { name: "Rust", role: "Handles native commands that save notes and run searches." },
      { name: "React", role: "Keeps the note list, editor and search results in sync." },
      { name: "TypeScript", role: "Defines the note data passed between the interface and native commands." },
      { name: "Tiptap", role: "Powers rich-text editing, checklists and code blocks." },
      { name: "SQLite", role: "Stores notes locally and uses FTS5 for full-text search." },
    ],
    github: "https://github.com/rashmiofficial45/RayNote",
    live: "https://raynote.rashmiranjanparija.in/#preview",
    icon: NotebookPen,
    evidence: { href: "/case-studies/raynote", label: "macOS case study" },
  },
];
