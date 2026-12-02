import Image from "next/image";
import { ArrowUpRight, ChevronDown, FolderSync, GraduationCap, PencilRuler } from "lucide-react";

const projects = [
  {
    title: "Learning platform",
    summary: "Course publishing with an admin dashboard.",
    description: "Course creators can publish and manage lessons through a Sanity-backed dashboard.",
    image: "/lms.png",
    imageAlt: "Learning platform interface",
    imageWidth: 3840,
    imageHeight: 2410,
    technologies: ["Next.js", "TypeScript", "Sanity", "Stripe", "Tailwind CSS", "Clerk"],
    github: "https://github.com/rashmiofficial45/LMS-Platform",
    live: "https://lms-platform-gamma-one.vercel.app/",
    icon: GraduationCap,
  },
  {
    title: "File Store",
    summary: "Real-time storage for shared workspaces.",
    description: "Teams can sync images, PDFs, and CSVs across workspaces with role-based access.",
    image: "/file-store.png",
    imageAlt: "File Store workspace interface",
    imageWidth: 3840,
    imageHeight: 2410,
    technologies: ["Next.js", "Convex", "shadcn/ui", "Clerk"],
    github: "https://github.com/rashmiofficial45/file-storage-app",
    live: "https://file-storage-app-nine.vercel.app/",
    icon: FolderSync,
  },
  {
    title: "Drawing canvas",
    summary: "A web canvas for freehand drawing and zooming.",
    description: "An Excalidraw-inspired project that explores drawing tools and zoomable canvases.",
    image: "/icon.webp",
    imageAlt: "Illustration for the drawing canvas project",
    imageWidth: 600,
    imageHeight: 315,
    technologies: ["Next.js", "Node.js", "WebSockets", "Zod"],
    github: "https://github.com/rashmiofficial45/Excalidraw-app",
    icon: PencilRuler,
  },
];

export default function ProjectsSection() {
  return (
    <section id="projects" className="portfolio-section" aria-labelledby="projects-title">
      <div className="section-heading"><h2 id="projects-title">Projects</h2></div>
      <div className="project-list">
        {projects.map((project) => (
          <details className="project" key={project.title}>
            <summary className="project-summary">
              <span className="icon-tile">
                <project.icon size={19} aria-hidden="true" />
              </span>
              <span className="project-heading">
                <span className="project-title">{project.title}</span>
                <span className="project-description">{project.summary}</span>
              </span>
              <ChevronDown className="project-chevron" size={16} aria-hidden="true" />
            </summary>
            <div className="project-details">
              <div className="project-links">
                <a href={project.github} aria-label={`Source code for ${project.title}`}>Source code <ArrowUpRight size={14} aria-hidden="true" /></a>
                {project.live && (
                  <a href={project.live} aria-label={`Live demo for ${project.title}`}>Live demo <ArrowUpRight size={14} aria-hidden="true" /></a>
                )}
              </div>
              <p>{project.description}</p>
              <ul className="technology-list" aria-label="Technologies">
                {project.technologies.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
              <Image
                src={project.image}
                alt={project.imageAlt}
                width={project.imageWidth}
                height={project.imageHeight}
                sizes="(max-width: 620px) calc(100vw - 78px), (max-width: 816px) calc(100vw - 160px), 656px"
              />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
