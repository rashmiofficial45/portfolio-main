type ExperienceRole = {
  id: string;
  title: string;
  startDate: string;
  endDate?: string;
  overview: string;
  achievements: readonly string[];
  technologies: readonly string[];
};

type ExperienceEntry = {
  id: string;
  employer: string;
  location: string;
  brand?: {
    logo: string;
    hoverColor?: string;
    offset?: string;
  };
  roles: readonly [ExperienceRole, ...ExperienceRole[]];
};

export const experience: readonly ExperienceEntry[] = [
  {
    id: "accenture",
    employer: "Accenture",
    location: "Bhubaneswar, India",
    brand: { logo: "/stack-icons/accenture.svg", hoverColor: "#a100ff", offset: "1px" },
    roles: [
      {
        id: "associate-software-engineer",
        title: "Associate Software Engineer",
        startDate: "2023-07",
        overview: "Built a healthcare app for patients, clinicians, and administrators with single sign-on and role-based access.",
        achievements: [
          "45% fewer redundant API calls and 35% faster time to interactive with React Query caching and client-side state management.",
          "50% faster API responses through Redis caching and database indexing.",
          "20+ reusable, accessible components in TypeScript and Tailwind CSS, helping the app reach a Lighthouse score of 98+.",
          "40% less manual work across three dashboards after integrating WebSocket and REST APIs.",
          "40% shorter release cycles with automated Jest and Vitest checks and 80%+ test coverage.",
        ],
        technologies: ["React", "TypeScript", "React Query", "Tailwind CSS", "Redis", "WebSockets", "CI/CD"],
      },
    ],
  },
];
