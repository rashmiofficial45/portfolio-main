import { ChevronDown, Code2 } from "lucide-react";

const technologies = ["React", "TypeScript", "React Query", "Redux Toolkit", "Tailwind CSS", "WebSockets", "CI/CD"];

export default function ExperienceSection() {
  return (
    <section id="experience" className="portfolio-section" aria-labelledby="experience-title">
      <div className="section-heading"><h2 id="experience-title">Experience</h2></div>
      <article className="experience-entry" aria-labelledby="experience-employer">
        <header className="experience-employer">
          <span className="experience-brand" aria-hidden="true" />
          <h3 id="experience-employer">Accenture</h3>
          <span className="experience-location">Bhubaneswar, India</span>
        </header>
        <details className="experience-role" open>
          <summary className="experience-summary">
            <span className="icon-tile experience-marker">
              <Code2 size={18} aria-hidden="true" />
            </span>
            <span className="experience-role-text">
              <span className="experience-role-title">Associate Software Engineer</span>
              <span className="experience-dates"><time dateTime="2023-07">July 2023</time> – Present</span>
            </span>
            <ChevronDown className="experience-chevron" size={17} aria-hidden="true" />
          </summary>
          <div className="experience-details">
            <ul className="experience-achievements">
              <li>Developed a React and TypeScript healthcare app with single sign-on and role-based access for patients, clinicians, and admins.</li>
              <li>Cut redundant API calls by <strong>45%</strong> and improved time to interactive by <strong>35%</strong> with React Query caching and client-side state management.</li>
              <li>Built <strong>20+ reusable, accessible components</strong> with TypeScript and Tailwind CSS, helping the app reach a <strong>98+ Lighthouse score</strong>.</li>
              <li>Integrated WebSocket and REST APIs across three dashboards, reducing manual work by <strong>40%</strong>.</li>
              <li>Added Jest and Vitest checks to CI/CD, maintained <strong>80%+ test coverage</strong>, and shortened release cycles by <strong>40%</strong>.</li>
            </ul>
            <ul className="technology-list" aria-label="Technologies used at Accenture">
              {technologies.map(technology => <li key={technology}>{technology}</li>)}
            </ul>
          </div>
        </details>
      </article>
    </section>
  );
}
