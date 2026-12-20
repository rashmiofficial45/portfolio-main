import type { ReactNode } from "react";
import { ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness, Code2, FolderOpen, Github, GraduationCap, Mail, UserRound, type LucideIcon } from "lucide-react";
import AboutSection from "@/components/AboutSection";
import CertificationsSection from "@/components/CertificationsSection";
import ContactSection from "@/components/ContactSection";
import EducationSection from "@/components/EducationSection";
import ExperienceSection from "@/components/ExperienceSection";
import GitHubActivity from "@/components/GitHubActivity";
import type { PortfolioSectionProps } from "@/components/PortfolioSection";
import ProjectsSection from "@/components/Projects";
import { FeaturedResources } from "@/components/ResourceList";
import SkillsSection from "@/components/SkillSection";
import { certificationGroups } from "@/data/certifications";
import { githubProfileUrl } from "@/data/profile";
import { projects } from "@/data/projects";
import { resourcesPath } from "@/data/resources";
import { skillGroups } from "@/data/skills";
import { getSavedGitHubActivity } from "@/lib/github-activity";

const certificationCount = certificationGroups.reduce(
  (total, group) => total + group.certifications.length,
  0,
);

type SectionEntry = Omit<PortfolioSectionProps, "children"> & {
  content: ReactNode;
  icon: LucideIcon;
  keywords?: string;
  showInNav?: boolean;
  href?: string;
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
    keywords: `work apps portfolio case study case studies document comparison rag citations guest demo file storage lms macos notes ${projects.map(project => project.title).join(" ")}`,
    showInNav: true,
    headingSuffix: <> <span className="section-count" aria-hidden="true">({projects.length})</span></>,
    note: { text: "What I built", side: "right" },
  },
  {
    id: "experience",
    title: "Experience",
    content: <ExperienceSection />,
    icon: BriefcaseBusiness,
    keywords: "employment jobs accenture healthcare dashboards software engineer",
    showInNav: true,
    note: { text: "At work", side: "left" },
  },
  {
    id: "skills",
    title: "Tech stack",
    content: <SkillsSection />,
    icon: Code2,
    keywords: `skills technologies frameworks languages frontend backend infrastructure nextjs testing ${skillGroups.flatMap(group => group.skills.map(skill => skill.label)).join(" ")}`,
    note: { text: "Tools I use", side: "right" },
  },
  {
    id: "certifications",
    title: "Certifications",
    content: <CertificationsSection />,
    icon: BadgeCheck,
    headingSuffix: <> <span className="section-count" aria-hidden="true">({certificationCount})</span></>,
    keywords: "certificates credentials anthropic claude aws google cloud gcp udacity 100xdevs meta coursera",
    note: { text: "Verify badges", side: "left" },
  },
  {
    id: "activity",
    title: "GitHub activity",
    content: <GitHubActivity initialDays={getSavedGitHubActivity()} />,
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
    id: "education",
    title: "Education",
    content: <EducationSection />,
    icon: GraduationCap,
    keywords: "degree university college ravenshaw academic bachelor",
    className: "education-section",
    note: { text: "My studies", side: "left" },
  },
  {
    id: "resources",
    title: "Resources",
    href: resourcesPath,
    icon: BookOpen,
    keywords: "reading list documentation research papers ai react next.js mongodb",
    showInNav: true,
    note: { text: "Worth a read", side: "right" },
    content: <FeaturedResources />,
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
