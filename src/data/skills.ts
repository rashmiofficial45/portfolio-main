import { Workflow, type LucideIcon } from "lucide-react";

type Skill = [label: string, icon: string | LucideIcon, href: string];

type SkillGroup = {
  name: string;
  skills: Skill[];
};

export const highlightedSkills = new Set([
  "JavaScript", "TypeScript",
  "React", "Next.js", "React Query", "Tailwind CSS", "Redux",
  "Node.js", "Express", "Redis", "Kafka",
  "Jest", "Vitest",
]);

export const skillGroups: SkillGroup[] = [
  {
    name: "Languages",
    skills: [
      ["JavaScript", "javascript", "https://developer.mozilla.org/en-US/docs/Web/JavaScript"],
      ["TypeScript", "typescript", "https://www.typescriptlang.org/download/"],
      ["HTML", "html5", "https://developer.mozilla.org/en-US/docs/Web/HTML"],
      ["CSS", "css3", "https://developer.mozilla.org/en-US/docs/Web/CSS"],
    ],
  },
  {
    name: "Frontend",
    skills: [
      ["React", "react", "https://react.dev/learn/installation"],
      ["Next.js", "nextjs", "https://nextjs.org/docs/app/getting-started/installation"],
      ["React Query", "reactquery", "https://tanstack.com/query/latest/docs/framework/react/installation"],
      ["Tailwind CSS", "tailwindcss", "https://tailwindcss.com/docs/installation"],
      ["Zustand", "zustand", "https://zustand.docs.pmnd.rs/learn/getting-started/introduction.html"],
      ["Redux", "redux", "https://redux.js.org/introduction/getting-started"],
      ["Motion", "motion", "https://motion.dev/docs/react"],
      ["Sass", "sass", "https://sass-lang.com/install/"],
      ["Recoil", "recoil", "https://recoiljs.org/docs/introduction/getting-started/"],
    ],
  },
  {
    name: "Backend & data",
    skills: [
      ["Node.js", "nodejs", "https://nodejs.org/en/download"],
      ["Express", "express", "https://expressjs.com/en/starter/installing/"],
      ["PostgreSQL", "postgresql", "https://www.postgresql.org/download/"],
      ["MongoDB", "mongodb", "https://www.mongodb.com/try/download/community"],
      ["Redis", "redis", "https://redis.io/docs/latest/operate/oss_and_stack/install/"],
      ["Convex", "convex", "https://docs.convex.dev/"],
      ["Kafka", "apachekafka", "https://kafka.apache.org/downloads/"],
      ["Stripe", "stripe", "https://docs.stripe.com/"],
      ["Clerk", "clerk", "https://clerk.com/docs"],
      ["Sanity", "sanity", "https://www.sanity.io/docs"],
    ],
  },
  {
    name: "Testing",
    skills: [
      ["Jest", "jest", "https://jestjs.io/docs/getting-started"],
      ["Cypress", "cypressio", "https://docs.cypress.io/app/get-started/install-cypress"],
      ["Vitest", "vitest", "https://vitest.dev/guide/"],
      ["React Testing Library", "testinglibrary", "https://testing-library.com/docs/react-testing-library/intro/"],
    ],
  },
  {
    name: "Infrastructure",
    skills: [
      ["AWS", "amazonwebservices", "https://aws.amazon.com/getting-started/"],
      ["Azure", "azure", "https://azure.microsoft.com/en-us"],
      ["GCP", "googlecloud", "https://cloud.google.com/"],
      ["Docker", "docker", "https://docs.docker.com/learn/"],
      ["Kubernetes", "kubernetes", "https://kubernetes.io/docs/setup/"],
      ["Git", "git", "https://git-scm.com/downloads/"],
      ["GitHub", "github", "https://github.com/"],
      ["CI/CD", Workflow, "https://docs.github.com/en/actions/get-started/understand-github-actions"],
    ],
  },
];

export const darkLogos = new Set(["amazonwebservices", "apachekafka", "cypressio", "express", "github", "motion", "nextjs"]);
