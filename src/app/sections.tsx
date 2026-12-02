import type { ReactNode } from "react";
import { ArrowUpRight, BadgeCheck, BriefcaseBusiness, Code2, FolderOpen, Github, Mail, UserRound, type LucideIcon } from "lucide-react";
import AboutSection from "@/components/AboutSection";
import CertificationsSection from "@/components/CertificationsSection";
import ContactSection from "@/components/ContactSection";
import ExperienceSection from "@/components/ExperienceSection";
import GitHubActivity from "@/components/GitHubActivity";
import type { PortfolioSectionProps } from "@/components/PortfolioSection";
import ProjectsSection from "@/components/Projects";
import SkillsSection from "@/components/SkillSection";
import { githubProfileUrl } from "@/data/profile";
import { projects } from "@/data/projects";

type SectionEntry = Omit<PortfolioSectionProps, "children"> & {
  content: ReactNode;
  icon: LucideIcon;
  keywords?: string;
  showInNav?: boolean;
};

export const sections: SectionEntry[] = [
  {
    id: "about",
    title: "About",
    content: <AboutSection />,
    icon: UserRound,
    keywords: "bio introduction",
    showInNav: true,
    note: { text: "My story", side: "left" },
  },
  {
    id: "projects",
    title: "Projects",
    content: <ProjectsSection />,
    icon: FolderOpen,
    keywords: "selected work apps portfolio",
    showInNav: true,
    headingSuffix: <> <span className="project-count" aria-hidden="true">({projects.length})</span></>,
    note: { text: "What I built", side: "right" },
  },
  {
    id: "experience",
    title: "Experience",
    content: <ExperienceSection />,
    icon: BriefcaseBusiness,
    keywords: "employment jobs accenture",
    showInNav: true,
    note: { text: "At work", side: "left" },
  },
  {
    id: "skills",
    title: "Tech stack",
    content: <SkillsSection />,
    icon: Code2,
    keywords: "skills frameworks frontend backend infrastructure",
    note: { text: "Tools I use", side: "right" },
  },
  {
    id: "certifications",
    title: "Certifications",
    content: <CertificationsSection />,
    icon: BadgeCheck,
    keywords: "certificates credentials anthropic claude aws google cloud gcp 100xdevs meta coursera",
    note: { text: "Verify badges", side: "left" },
  },
  {
    id: "activity",
    title: "GitHub activity",
    content: <GitHubActivity />,
    icon: Github,
    keywords: "calendar contributions commits",
    className: "activity-section",
    note: { text: "My commits", side: "right" },
    headingAction: (
      <a className="activity-profile-heading" href={githubProfileUrl} target="_blank" rel="noopener">
        View profile <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    content: <ContactSection />,
    icon: Mail,
    keywords: "email phone",
    showInNav: true,
  },
];
