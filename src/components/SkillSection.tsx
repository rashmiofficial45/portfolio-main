import Image from "next/image";
import { skillGroups } from "@/data/skills";

export default function SkillsSection() {
  return (
    <dl className="skill-groups">
      {skillGroups.map(({ name, skills }) => (
        <div className="skill-group" key={name}>
          <dt>{name}</dt>
          <dd>
            <ul className="technology-list">
              {skills.map(({ label, icon: Icon, iconExtension = "svg", href, highlighted, needsLightBacking, accessibleLabel }) => (
                <li className={highlighted ? "skill-badge skill-badge-highlighted" : "skill-badge"} key={label}>
                  <a href={href} target="_blank" rel="noopener" aria-label={accessibleLabel}>
                    {typeof Icon === "string" ? (
                      <Image
                        className={needsLightBacking ? "skill-icon skill-icon-dark-mark" : "skill-icon"}
                        src={`/stack-icons/${Icon}.${iconExtension}`}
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
