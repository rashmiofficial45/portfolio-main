type ExperienceRole = {
  id: string;
  title: string;
  // Use YYYY-MM for both dates and omit endDate for a current role.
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
        id: "infra-managed-service-analyst",
        title: "Infra Managed Service Analyst",
        startDate: "2023-07",
        overview: "I work on a healthcare application for patients, clinicians and administrators.",
        achievements: [
          {
            area: "Sign-in and access",
            detail: "I integrated single sign-on and role-based access, so patients, clinicians and administrators each see only the actions their role allows.",
          },
          {
            area: "Live dashboards",
            detail: "I combined REST responses with WebSocket updates across three dashboards, so teams see changes without refreshing. React Query caches the data and shows edits immediately while the server confirms them.",
          },
          {
            area: "Shared components",
            detail: "I built reusable TypeScript controls with Tailwind CSS to keep the interface consistent across healthcare workflows.",
          },
          {
            area: "API performance",
            detail: "I cached repeated API responses in Redis and indexed the MongoDB fields used in frequent queries, reducing repeated database work.",
          },
          {
            area: "Release checks",
            detail: "I wrote unit and integration tests with Jest and Vitest and configured the CI/CD pipeline to block deployment if tests fail.",
          },
        ],
        technologies: ["React", "TypeScript", "React Query", "Tailwind CSS", "Redis", "MongoDB", "WebSockets", "Jest", "Vitest", "CI/CD"],
      },
    ],
  },
];
