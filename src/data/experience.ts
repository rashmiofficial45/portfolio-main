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
        overview: "I build healthcare workflows for patients, clinicians and administrators in React and TypeScript.",
        achievements: [
          {
            area: "Sign-in and access",
            detail: "I integrated single sign-on and used role-based access control to show patients, clinicians and administrators the actions available to them.",
          },
          {
            area: "Live dashboards",
            detail: "I connected three dashboards to REST APIs and WebSockets so updates appear without a refresh. I used React Query to cache responses and display edits while the server confirmed them.",
          },
          {
            area: "Shared components",
            detail: "I built reusable TypeScript controls with Tailwind CSS to keep the interface consistent across healthcare workflows.",
          },
          {
            area: "API performance",
            detail: "I cached repeated API responses in Redis and indexed the MongoDB fields used in frequent queries.",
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
