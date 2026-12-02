import { ChevronDown, Code2 } from "lucide-react";

const technologies = ["React", "TypeScript", "React Query", "Tailwind CSS", "Redis", "WebSockets", "CI/CD"];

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
            <span className="experience-marker">
              <Code2 size={18} aria-hidden="true" />
            </span>
            <span className="experience-role-text">
              <span className="experience-role-title">Associate Software Engineer</span>
              <span className="experience-dates"><time dateTime="2023-07">July 2023</time> – Present</span>
            </span>
            <ChevronDown className="experience-chevron" size={17} aria-hidden="true" />
          </summary>
          <div className="experience-details">
            <p className="experience-overview">
              Built a healthcare app for patients, clinicians, and administrators with single sign-on and role-based access.
            </p>
            <ul className="experience-achievements">
              <li>45% fewer redundant API calls and 35% faster time to interactive with React Query caching and client-side state management.</li>
              <li>50% faster API responses through Redis caching and database indexing.</li>
              <li>20+ reusable, accessible components in TypeScript and Tailwind CSS, helping the app reach a Lighthouse score of 98+.</li>
              <li>40% less manual work across three dashboards after integrating WebSocket and REST APIs.</li>
              <li>40% shorter release cycles with automated Jest and Vitest checks and 80%+ test coverage.</li>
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
