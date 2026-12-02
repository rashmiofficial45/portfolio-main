const groups = [
  {
    name: "Frontend",
    skills: ["JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "shadcn/ui", "Sass", "Redux", "Zustand", "Recoil"],
  },
  {
    name: "Backend & data",
    skills: ["Node.js", "Express", "PostgreSQL", "MongoDB", "Redis", "GraphQL", "REST APIs"],
  },
  {
    name: "Infrastructure",
    skills: ["AWS", "Docker", "Kubernetes", "Git"],
  },
];

export default function SkillsSection() {
  return (
    <section id="skills" className="portfolio-section" aria-labelledby="skills-title">
      <div className="section-heading"><h2 id="skills-title">Tech stack</h2></div>
      <dl className="skill-groups">
        {groups.map(({ name, skills }) => (
          <div className="skill-group" key={name}>
            <dt>{name}</dt>
            <dd>
              <ul className="technology-list">
                {skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
