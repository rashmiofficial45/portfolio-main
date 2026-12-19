import { ArrowUpRight, ChevronDown } from "lucide-react";
import { projects } from "@/data/projects";

export default function ProjectsSection() {
  return (
    <ul className="project-list" role="list">
      {projects.map(({ title, summary, date, description, technologies, icon: Icon, caseStudy, live, github, evidence }) => (
        <li className="project-entry" key={title}>
          {live && (
            <a className="project-demo" href={live} target="_blank" rel="noopener" aria-label={`Live demo for ${title}`}>
              Live <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <details className="project">
            <summary className="project-summary">
              <span className="project-symbol" aria-hidden="true">
                <span className="icon-tile"><Icon size={18} /></span>
              </span>
              <span className="project-heading">
                <span className="project-title">{title}</span>
                <span className="project-description">
                  {date && <><time dateTime={date.value}>{date.label}</time>{" · "}</>}
                  {summary}
                </span>
              </span>
              <ChevronDown className="project-chevron" size={17} aria-hidden="true" />
            </summary>

            <div className="project-details">
              <p>{description}</p>
              <dl className="project-case-study">
                {caseStudy.map(({ question, answer, source }) => (
                  <div key={question}>
                    <dt>{question}</dt>
                    <dd>
                      {answer}
                      {source && <> <a className="underline underline-offset-2" href={source.href} target="_blank" rel="noopener">{source.label}</a></>}
                    </dd>
                  </div>
                ))}
              </dl>
              <ul className="technology-list" aria-label={`Technologies used for ${title}`}>
                {technologies.map(technology => <li key={technology}>{technology}</li>)}
              </ul>
            </div>
            <div className="project-links">
              <a href={github} target="_blank" rel="noopener" aria-label={`Source code for ${title}`}>
                Source code <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              {evidence && (
                <a href={evidence.href} target="_blank" rel="noopener" aria-label={`${evidence.label} for ${title}`}>
                  {evidence.label} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
