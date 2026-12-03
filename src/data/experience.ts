type ExperienceRole = {
  id: string;
  title: string;
  startDate: string;
  endDate?: string;
  overview: string;
  achievements: readonly { area: string; detail: string }[];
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
        overview: "Built patient, clinician, and administrator workflows in a healthcare app with single sign-on and role-based access.",
        achievements: [
          {
            area: "API performance",
            detail: "Improved response times for the healthcare app’s APIs by adding Redis caching for repeat reads and MongoDB indexes for database lookups.",
          },
          {
            area: "Real-time dashboards",
            detail: "Integrated WebSocket updates and REST APIs across three dashboards, reducing manual operations by 40%.",
          },
          {
            area: "Frontend performance",
            detail: "Used React Query caching and optimistic updates to cut redundant API calls by 45% and improve time to interactive by 35%.",
          },
          {
            area: "Accessible interfaces",
            detail: "Built 20+ reusable, accessible components in TypeScript and Tailwind CSS.",
          },
          {
            area: "Release automation",
            detail: "Maintained 80%+ frontend unit and integration test coverage and gated deployments on Jest and Vitest checks, helping shorten release cycles by 40%.",
          },
        ],
        technologies: ["React", "TypeScript", "React Query", "Tailwind CSS", "Redis", "MongoDB", "WebSockets", "Jest", "Vitest", "CI/CD"],
      },
    ],
  },
];
