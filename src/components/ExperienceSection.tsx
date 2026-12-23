import { Building2, ChevronDown, Code2 } from "lucide-react";
import type { CSSProperties } from "react";
import { experience } from "@/data/experience";

const monthAndYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** Format month-only dates in UTC to avoid slipping into the previous month west of Greenwich. */
function ExperienceDate({ date }: { date: string }) {
  return <time dateTime={date}>{monthAndYear.format(new Date(`${date}-01T00:00:00Z`))}</time>;
}

export default function ExperienceSection() {
  return (
    <>
      {experience.map(({ id, employer, location, brand, roles }, employerIndex) => (
        <article className="experience-entry" key={id} aria-labelledby={`experience-employer-${id}`}>
          <header className="experience-employer">
            {brand ? (
              <span
                className="experience-brand"
                aria-hidden="true"
                data-branded=""
                style={{
                  "--experience-brand-logo": `url(${brand.logo})`,
                  "--experience-brand-color": brand.hoverColor,
                  "--experience-brand-offset": brand.offset,
                } as CSSProperties}
              />
            ) : (
              <span className="experience-brand" aria-hidden="true"><Building2 size={17} /></span>
            )}
            <h3 id={`experience-employer-${id}`}>{employer}</h3>
            <span className="experience-location">{location}</span>
          </header>
          {/* Place employer-wide content above this loop and role-specific content inside it. */}
          {roles.map(({ id: roleId, title, startDate, endDate, overview, achievements, technologies }, roleIndex) => (
            <details className="experience-role" key={roleId} open={employerIndex === 0 && roleIndex === 0}>
              <summary className="experience-summary">
                <span className="experience-marker">
                  <Code2 size={18} aria-hidden="true" />
                </span>
                <span className="experience-role-text">
                  <span className="experience-role-title">{title}</span>
                  <span className="experience-dates">
                    <ExperienceDate date={startDate} /> – {endDate ? <ExperienceDate date={endDate} /> : "Present"}
                  </span>
                </span>
                <ChevronDown className="experience-chevron" size={17} aria-hidden="true" />
              </summary>
              <div className="experience-details">
                <p className="experience-overview">{overview}</p>
                <ul className="experience-achievements">
                  {achievements.map(({ area, detail }) => (
                    <li key={area}>
                      <strong>{area}</strong>
                      <p>{detail}</p>
                    </li>
                  ))}
                </ul>
                <ul className="technology-list" aria-label={`Technologies used at ${employer}`}>
                  {technologies.map(technology => <li key={technology}>{technology}</li>)}
                </ul>
              </div>
            </details>
          ))}
        </article>
      ))}
    </>
  );
}
