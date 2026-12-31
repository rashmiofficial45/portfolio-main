import { experience } from "./experience";

/** Count completed years since the first role, so the figure stays correct without edits. */
function completedYears(start: string, now = new Date()) {
  const [year, month] = start.split("-").map(Number);
  return now.getUTCFullYear() - year - (now.getUTCMonth() + 1 < month ? 1 : 0);
}

const careerStart = experience.flatMap(({ roles }) => roles.map(role => role.startDate)).sort()[0];

export const profile = {
  name: "Rashmi Ranjan Parija",
  initials: "RP",
  role: "Full-stack developer",
  specialties: "React, TypeScript & Next.js",
  experience: `${completedYears(careerStart)}+ years of experience`,
  location: "Bhubaneswar, India",
  phone: {
    value: "+916370984679",
    display: "+91 63709 84679",
  },
};

export const emailAddress = "rashmiofficial45@gmail.com";
/** The activity fetcher derives the GitHub username from the first path segment. */
export const githubProfileUrl = "https://github.com/rashmiofficial45";
export const linkedInProfileUrl = "https://www.linkedin.com/in/rashmi-ranjan-parija/";

export const socialLinks = [
  { name: "X", icon: "x", href: "https://x.com/RashmiRaPari264" },
  { name: "GitHub", icon: "github", href: githubProfileUrl },
  { name: "LinkedIn", icon: "linkedin", href: linkedInProfileUrl },
];

export const resume = {
  href: "/resume2.pdf",
  filename: "Rashmi's Resume.pdf",
};
