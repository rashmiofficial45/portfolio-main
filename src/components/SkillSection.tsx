import Image from "next/image";
import { darkLogos, highlightedSkills, skillGroups } from "@/data/skills";

export default function SkillsSection() {
  return (
    <dl className="skill-groups">
      {skillGroups.map(({ name, skills }) => (
        <div className="skill-group" key={name}>
          <dt>{name}</dt>
          <dd>
            <ul className="technology-list">
              {skills.map(([label, Icon, href]) => (
                <li className={highlightedSkills.has(label) ? "skill-badge skill-badge-highlighted" : "skill-badge"} key={label}>
                  <a href={href} target="_blank" rel="noopener" aria-label={label === "CI/CD" ? "CI/CD with GitHub Actions" : undefined}>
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
                  </a>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
