import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { ProjectIcon } from "@/components/SkillIcon";
import HomePageLink from "@/components/HomePageLink";
import { projects } from "@/data/projects";

/** Keep the demo link outside the disclosure so opening a demo never toggles the project details. */
export default function ProjectsSection() {
  return (
    <ul className="project-list" role="list">
      {/* Add projects in src/data/projects.ts. Everything inside this map repeats per project. */}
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
                <span className="project-description">{summary}</span>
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
              <div className="project-stack">
                <h3>How it’s built</h3>
                <dl>
                  {technologies.map(({ name, role }) => (
                    <div key={name}>
                      <dt>
                        <span className="project-tool"><ProjectIcon name={name} />{name}</span>
                      </dt>
                      <dd>{role}</dd>
                    </div>
                  ))}
                </dl>
              </div>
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
              {date && <time dateTime={date.value}>{date.label}</time>}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
