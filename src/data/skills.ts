import { Workflow, type LucideIcon } from "lucide-react";

export type Skill = {
  label: string;
  // Use a filename stem from public/stack-icons for brand artwork or a Lucide component for a generic symbol.
  icon: string | LucideIcon;
  iconExtension?: "webp";
  href: string;
  highlighted?: boolean;
  needsLightBacking?: boolean;
  accessibleLabel?: string;
};

type SkillGroup = {
  name: string;
  skills: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    name: "Core skills",
    skills: [
      { label: "React", icon: "react", href: "https://react.dev/learn/installation", highlighted: true },
      { label: "TypeScript", icon: "typescript", href: "https://www.typescriptlang.org/download/", highlighted: true },
      { label: "JavaScript", icon: "javascript", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", highlighted: true },
      { label: "React Query", icon: "reactquery", href: "https://tanstack.com/query/latest/docs/framework/react/installation", highlighted: true },
      { label: "Tailwind CSS", icon: "tailwindcss", href: "https://tailwindcss.com/docs/installation", highlighted: true },
      { label: "Redux", icon: "redux", href: "https://redux.js.org/introduction/getting-started", highlighted: true },
      { label: "Zustand", icon: "zustand", iconExtension: "webp", href: "https://zustand.docs.pmnd.rs/learn/getting-started/introduction.html" },
      { label: "MongoDB", icon: "mongodb", href: "https://www.mongodb.com/try/download/community" },
      { label: "Redis", icon: "redis", href: "https://redis.io/docs/latest/operate/oss_and_stack/install/", highlighted: true },
      { label: "Jest", icon: "jest", href: "https://jestjs.io/docs/getting-started", highlighted: true },
      { label: "Vitest", icon: "vitest", href: "https://vitest.dev/guide/", highlighted: true },
      { label: "CI/CD", icon: Workflow, href: "https://docs.github.com/en/actions/get-started/understand-github-actions", accessibleLabel: "CI/CD guide from GitHub" },
    ],
  },
  {
    name: "Personal projects",
    skills: [
      { label: "Next.js", icon: "nextjs", href: "https://nextjs.org/docs/app/getting-started/installation", highlighted: true, needsLightBacking: true },
      { label: "HTML", icon: "html5", href: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
      { label: "CSS", icon: "css3", href: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
      { label: "Motion", icon: "motion", href: "https://motion.dev/docs/react", needsLightBacking: true },
      { label: "Node.js", icon: "nodejs", href: "https://nodejs.org/en/download", highlighted: true },
      { label: "Express", icon: "express", href: "https://expressjs.com/en/starter/installing/", highlighted: true, needsLightBacking: true },
      { label: "Convex", icon: "convex", href: "https://docs.convex.dev/" },
      { label: "Clerk", icon: "clerk", href: "https://clerk.com/docs" },
      { label: "Sanity", icon: "sanity", href: "https://www.sanity.io/docs" },
      { label: "Stripe", icon: "stripe", href: "https://docs.stripe.com/" },
      { label: "Docker", icon: "docker", href: "https://docs.docker.com/learn/" },
      { label: "Git", icon: "git", href: "https://git-scm.com/install/" },
      { label: "GitHub", icon: "github", href: "https://github.com/", needsLightBacking: true },
    ],
  },
  {
    name: "Cloud training",
    skills: [
      { label: "AWS", icon: "amazonwebservices", href: "https://aws.amazon.com/getting-started/", needsLightBacking: true },
      { label: "GCP", icon: "googlecloud", href: "https://cloud.google.com/" },
      { label: "Azure", icon: "azure", href: "https://azure.microsoft.com/en-us" },
    ],
  },
  {
    name: "Other tools",
    skills: [
      { label: "Sass", icon: "sass", href: "https://sass-lang.com/install/" },
      { label: "Recoil", icon: "recoil", href: "https://recoiljs.org/docs/introduction/getting-started/" },
      { label: "PostgreSQL", icon: "postgresql", href: "https://www.postgresql.org/download/" },
      { label: "Kafka", icon: "apachekafka", href: "https://kafka.apache.org/community/downloads/", highlighted: true, needsLightBacking: true },
      { label: "Cypress", icon: "cypressio", href: "https://docs.cypress.io/app/get-started/install-cypress", needsLightBacking: true },
      { label: "React Testing Library", icon: "testinglibrary", href: "https://testing-library.com/docs/react-testing-library/intro/" },
      { label: "Kubernetes", icon: "kubernetes", href: "https://kubernetes.io/docs/setup/" },
    ],
  },
];
