import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import HomePageLink from "@/components/HomePageLink";
import { projects } from "@/data/projects";

/** Keep the demo link outside the disclosure so opening a demo never toggles the project details. */
export default function ProjectsSection() {
  return (
    <ul className="project-list" role="list">
      {/* Add projects in src/data/projects.ts. Everything inside this map repeats per project. */}
      {projects.map(({ title, summary, result, date, description, technologies, icon: Icon, caseStudy, live, github, evidence }) => (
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
                  {/* Keep always-visible metrics here. Interactive controls belong outside summary. */}
                  <span className="project-result">{result}</span>
                </span>
              </span>
              <ChevronDown className="project-chevron" size={17} aria-hidden="true" />
            </summary>

            {/* Put expanded-only content here and supporting links in project-links below. */}
            <div className="project-details">
              <p>{description}</p>
              <dl className="project-case-study">
                {caseStudy.map(({ question, answer, source }) => (
                  <div key={question}>
                    <dt>{question}</dt>
                    <dd>
                      {answer}
                      {source && <> <a className="underline underline-offset-2" href={source.href}>{source.label}</a></>}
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
                <HomePageLink returnTo="project" href={evidence.href} aria-label={`${evidence.label} for ${title}`}>
                  {evidence.label} <ArrowRight size={14} aria-hidden="true" />
                </HomePageLink>
              )}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
