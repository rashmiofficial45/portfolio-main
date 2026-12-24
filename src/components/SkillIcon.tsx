import Image from "next/image";
import { Cloud, Code2, TextCursorInput } from "lucide-react";
import { skillGroups, type Skill } from "@/data/skills";

type IconProps = Pick<Skill, "icon" | "iconExtension" | "needsLightBacking">;

export default function SkillIcon({ icon: Icon, iconExtension, needsLightBacking }: IconProps) {
  if (typeof Icon !== "string") return <Icon className="skill-icon" size={16} aria-hidden="true" />;

  return (
    <Image
      className={needsLightBacking ? "skill-icon skill-icon-dark-mark" : "skill-icon"}
      src={`/stack-icons/${Icon}.${iconExtension ?? "svg"}`}
      width={16}
      height={16}
      alt=""
      unoptimized
    />
  );
}

// Match the Tech stack by label. Register tools used only in project details here.
const projectIcons = new Map<string, IconProps>([
  ...skillGroups.flatMap(group => group.skills.map(skill => [skill.label, skill] as const)),
  ["Ollama", { icon: "ollama", needsLightBacking: true }],
  ["Oracle Cloud", { icon: Cloud }],
  ["shadcn/ui", { icon: "shadcnui", needsLightBacking: true }],
  ["Tauri", { icon: "tauri" }],
  ["Rust", { icon: "rust", needsLightBacking: true }],
  ["Tiptap", { icon: TextCursorInput }],
  ["SQLite", { icon: "sqlite", needsLightBacking: true }],
]);

export function ProjectIcon({ name }: { name: string }) {
  return <SkillIcon {...(projectIcons.get(name) ?? { icon: Code2 })} />;
}
