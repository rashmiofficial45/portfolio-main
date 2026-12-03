import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness, Code2, FolderOpen, Github, GraduationCap, Mail, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import AboutSection from "@/components/AboutSection";
import CertificationsSection from "@/components/CertificationsSection";
import ContactSection from "@/components/ContactSection";
import EducationSection from "@/components/EducationSection";
import ExperienceSection from "@/components/ExperienceSection";
import GitHubActivity from "@/components/GitHubActivity";
import type { PortfolioSectionProps } from "@/components/PortfolioSection";
import ProjectsSection from "@/components/Projects";
import SkillsSection from "@/components/SkillSection";
import { githubProfileUrl } from "@/data/profile";
import { projects } from "@/data/projects";
import { featuredResources } from "@/data/resources";
import { getGitHubActivity } from "@/lib/github-activity";

async function GitHubActivitySection() {
  const activity = await getGitHubActivity();
  const range = `${activity.days[0].date}:${activity.days.at(-1)?.date}`;
  return <GitHubActivity key={range} {...activity} />;
}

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
    keywords: "skills technologies frameworks languages frontend backend infrastructure react typescript next.js testing",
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
    content: <GitHubActivitySection />,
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
    href: "/resources",
    icon: BookOpen,
    keywords: "reading list documentation research papers ai react next.js mongodb",
    showInNav: true,
    note: { text: "Worth a read", side: "right" },
    content: (
      <>
        <ul className="resource-list resource-preview">
          {featuredResources.map(({ title, source, href }) => (
            <li key={href}>
              <a className="resource-link" href={href} target="_blank" rel="noopener noreferrer">
                <div>
                  <h3>{title}</h3>
                  <p className="resource-source">{source}</p>
                </div>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <Link className="resources-browse" href="/resources">Browse resources <ArrowRight size={14} aria-hidden="true" /></Link>
      </>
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
