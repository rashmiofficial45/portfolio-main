import { Workflow, type LucideIcon } from "lucide-react";

type Skill = {
  label: string;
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
    name: "Languages",
    skills: [
      { label: "JavaScript", icon: "javascript", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", highlighted: true },
      { label: "TypeScript", icon: "typescript", href: "https://www.typescriptlang.org/download/", highlighted: true },
      { label: "HTML", icon: "html5", href: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
      { label: "CSS", icon: "css3", href: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
    ],
  },
  {
    name: "Frontend",
    skills: [
      { label: "React", icon: "react", href: "https://react.dev/learn/installation", highlighted: true },
      { label: "Next.js", icon: "nextjs", href: "https://nextjs.org/docs/app/getting-started/installation", highlighted: true, needsLightBacking: true },
      { label: "React Query", icon: "reactquery", href: "https://tanstack.com/query/latest/docs/framework/react/installation", highlighted: true },
      { label: "Tailwind CSS", icon: "tailwindcss", href: "https://tailwindcss.com/docs/installation", highlighted: true },
      { label: "Zustand", icon: "zustand", iconExtension: "webp", href: "https://zustand.docs.pmnd.rs/learn/getting-started/introduction.html" },
      { label: "Redux", icon: "redux", href: "https://redux.js.org/introduction/getting-started", highlighted: true },
      { label: "Motion", icon: "motion", href: "https://motion.dev/docs/react", needsLightBacking: true },
      { label: "Sass", icon: "sass", href: "https://sass-lang.com/install/" },
      { label: "Recoil", icon: "recoil", href: "https://recoiljs.org/docs/introduction/getting-started/" },
    ],
  },
  {
    name: "Backend & data",
    skills: [
      { label: "Node.js", icon: "nodejs", href: "https://nodejs.org/en/download", highlighted: true },
      { label: "Express", icon: "express", href: "https://expressjs.com/en/starter/installing/", highlighted: true, needsLightBacking: true },
      { label: "PostgreSQL", icon: "postgresql", href: "https://www.postgresql.org/download/" },
      { label: "MongoDB", icon: "mongodb", href: "https://www.mongodb.com/try/download/community" },
      { label: "Redis", icon: "redis", href: "https://redis.io/docs/latest/operate/oss_and_stack/install/", highlighted: true },
      { label: "Convex", icon: "convex", href: "https://docs.convex.dev/" },
      { label: "Kafka", icon: "apachekafka", href: "https://kafka.apache.org/downloads/", highlighted: true, needsLightBacking: true },
      { label: "Stripe", icon: "stripe", href: "https://docs.stripe.com/" },
      { label: "Clerk", icon: "clerk", href: "https://clerk.com/docs" },
      { label: "Sanity", icon: "sanity", href: "https://www.sanity.io/docs" },
    ],
  },
  {
    name: "Testing",
    skills: [
      { label: "Jest", icon: "jest", href: "https://jestjs.io/docs/getting-started", highlighted: true },
      { label: "Cypress", icon: "cypressio", href: "https://docs.cypress.io/app/get-started/install-cypress", needsLightBacking: true },
      { label: "Vitest", icon: "vitest", href: "https://vitest.dev/guide/", highlighted: true },
      { label: "React Testing Library", icon: "testinglibrary", href: "https://testing-library.com/docs/react-testing-library/intro/" },
    ],
  },
  {
    name: "Infrastructure",
    skills: [
      { label: "AWS", icon: "amazonwebservices", href: "https://aws.amazon.com/getting-started/", needsLightBacking: true },
      { label: "Azure", icon: "azure", href: "https://azure.microsoft.com/en-us" },
      { label: "GCP", icon: "googlecloud", href: "https://cloud.google.com/" },
      { label: "Docker", icon: "docker", href: "https://docs.docker.com/learn/" },
      { label: "Kubernetes", icon: "kubernetes", href: "https://kubernetes.io/docs/setup/" },
      { label: "Git", icon: "git", href: "https://git-scm.com/downloads/" },
      { label: "GitHub", icon: "github", href: "https://github.com/", needsLightBacking: true },
      { label: "CI/CD", icon: Workflow, href: "https://docs.github.com/en/actions/get-started/understand-github-actions", accessibleLabel: "CI/CD with GitHub Actions" },
    ],
  },
];
