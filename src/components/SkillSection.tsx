import SkillIcon from "@/components/SkillIcon";
import { skillGroups } from "@/data/skills";

export default function SkillsSection() {
  return (
    <dl className="skill-groups">
      {skillGroups.map(({ name, skills }) => (
        <div className="skill-group" key={name}>
          <dt>{name}</dt>
          <dd>
            <ul className="technology-list">
              {skills.map(({ label, icon: Icon, iconExtension, href, highlighted, needsLightBacking, accessibleLabel }) => (
                <li className={highlighted ? "skill-badge skill-badge-highlighted" : "skill-badge"} key={label}>
                  <a href={href} target="_blank" rel="noopener" aria-label={accessibleLabel}>
                    <SkillIcon icon={Icon} iconExtension={iconExtension} needsLightBacking={needsLightBacking} />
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
