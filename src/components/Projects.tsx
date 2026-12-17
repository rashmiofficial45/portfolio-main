import { ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { projects } from "@/data/projects";

export default function ProjectsSection() {
  return (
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
              {project.caseStudy ? (
                <dl className="project-case-study">
                  {project.caseStudy.map(({ question, answer }) => (
                    <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>
                  ))}
                </dl>
              ) : (
                <ul className="project-highlights">
                  {project.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}
                </ul>
              )}
              <ul className="technology-list" aria-label={`Technologies used for ${project.title}`}>
                {project.technologies.map(technology => <li key={technology}>{technology}</li>)}
              </ul>
              <div className="project-links">
                {project.caseStudyLink && (
                  <Link href={project.caseStudyLink.href} aria-label={`${project.caseStudyLink.label} for ${project.title}`}>
                    {project.caseStudyLink.label} <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                )}
                {project.live && (
                  <a href={project.live} target="_blank" rel="noopener" aria-label={`${project.liveLabel ?? "Live demo"} for ${project.title}`}>
                    {project.liveLabel ?? "Live demo"} <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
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
            aria-label={project.live
              ? `${project.liveLabel ?? "Live demo"} for ${project.title}`
              : `Open ${project.title} repository`}
          >
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
