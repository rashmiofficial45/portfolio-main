import Image from "next/image";
import { Workflow, type LucideIcon } from "lucide-react";

type Skill = [label: string, icon: string | LucideIcon];

const groups: { name: string; skills: Skill[] }[] = [
  {
    name: "Languages",
    skills: [["JavaScript", "javascript"], ["TypeScript", "typescript"]],
  },
  {
    name: "Frontend",
    skills: [
      ["React", "react"], ["Next.js", "nextjs"], ["Tailwind CSS", "tailwindcss"], ["Zustand", "zustand"],
      ["Redux", "redux"], ["Cypress", "cypressio"], ["Motion", "motion"], ["Sass", "sass"], ["Recoil", "recoil"],
    ],
  },
  {
    name: "Backend & data",
    skills: [
      ["Node.js", "nodejs"], ["Express", "express"], ["PostgreSQL", "postgresql"], ["MongoDB", "mongodb"],
      ["Redis", "redis"], ["Convex", "convex"], ["Kafka", "apachekafka"],
      ["Stripe", "stripe"], ["Clerk", "clerk"], ["Sanity", "sanity"],
    ],
  },
  {
    name: "Infrastructure",
    skills: [
      ["AWS", "amazonwebservices"], ["Azure", "azure"], ["GCP", "googlecloud"],
      ["Docker", "docker"], ["Kubernetes", "kubernetes"], ["Git", "git"], ["GitHub", "github"], ["CI/CD", Workflow],
    ],
  },
];

const darkLogos = new Set(["amazonwebservices", "apachekafka", "cypressio", "express", "github", "motion", "nextjs"]);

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
                {skills.map(([label, Icon]) => (
                  <li className="skill-badge" key={label}>
                    {typeof Icon === "string" ? (
                      <Image
                        className={darkLogos.has(Icon) ? "skill-icon skill-icon-dark-mark" : "skill-icon"}
                        src={`/stack-icons/${Icon}.svg`}
                        width={16}
                        height={16}
                        alt=""
                        unoptimized
                      />
                    ) : (
                      <Icon className="skill-icon" size={16} aria-hidden="true" />
                    )}
                    {label}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
