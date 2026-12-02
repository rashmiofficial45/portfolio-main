import { ArrowUpRight, ChevronDown, FolderSync, GraduationCap, PencilRuler } from "lucide-react";

const projects = [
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

export default function ProjectsSection() {
  return (
    <section id="projects" className="portfolio-section" aria-labelledby="projects-title">
      <div className="section-heading">
        <h2 id="projects-title">Projects <span className="project-count" aria-hidden="true">({projects.length})</span></h2>
        <span className="section-note section-note-right" aria-hidden="true">What I built <span /></span>
      </div>

      <ul className="project-list" role="list">
        {projects.map((project, index) => (
          <li className="project-entry" key={project.title}>
            <details className="project" open={index === 0}>
              <summary className="project-summary">
                <span className="project-symbol" aria-hidden="true">
                  <span className="icon-tile"><project.icon size={18} /></span>
                </span>
                <span className="project-heading">
                  <span className="project-title">{project.title}</span>
                  <span className="project-description">
                    {project.date && <><time dateTime={project.date.value}>{project.date.label}</time>{" · "}</>}
                    {project.summary}
                  </span>
                </span>
                <ChevronDown className="project-chevron" size={17} aria-hidden="true" />
              </summary>

              <div className="project-details">
                <p>{project.description}</p>
                <ul className="project-highlights">
                  {project.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}
                </ul>
                <ul className="technology-list" aria-label={`Technologies used for ${project.title}`}>
                  {project.technologies.map(technology => <li key={technology}>{technology}</li>)}
                </ul>
                <div className="project-links">
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noopener" aria-label={`Live demo for ${project.title}`}>Live demo <ArrowUpRight size={14} aria-hidden="true" /></a>
                  )}
                  <a href={project.github} target="_blank" rel="noopener" aria-label={`Source code for ${project.title}`}>Source code <ArrowUpRight size={14} aria-hidden="true" /></a>
                </div>
              </div>
            </details>
            <a
              className="project-shortcut"
              href={project.live ?? project.github}
              target="_blank"
              rel="noopener"
              aria-label={`Open ${project.title} ${project.live ? "demo" : "repository"}`}
            >
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
