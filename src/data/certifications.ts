type Certification = {
  title: string;
  issuer: string;
  href: string;
  artwork: string;
  issuerLogo?: boolean;
  issuedOn?: string;
};

const cloudCertifications: Certification[] = [
  {
    title: "AWS Certified Machine Learning Engineer - Associate",
    issuer: "Amazon Web Services",
    issuedOn: "2026-06-23",
    href: "https://cp.certmetrics.com/amazon/en/public/verify/credential/4572e66ad8c049e4818d54cc57c34d3b",
    artwork: "aws-machine-learning-engineer",
  },
  {
    title: "Associate Cloud Engineer Certification",
    issuedOn: "2026-01-06",
    issuer: "Google Cloud",
    href: "https://www.credly.com/badges/6c4b4941-14c7-452b-b150-4b951ed73813/public_url",
    artwork: "google-associate-cloud-engineer",
  },
  {
    title: "Certified Partner Specialist Gemini Agent Development",
    issuedOn: "2026-09-24",
    issuer: "Google Cloud",
    href: "https://www.credly.com/badges/7a9c7f31-8517-47cf-bb22-4debc794b49c/public_url",
    artwork: "google-gemini-agent-development",
  },
  {
    title: "Claude Certified Architect - Professional",
    issuer: "Anthropic",
    issuedOn: "2026-11-01",
    href: "https://www.credly.com/badges/3857efc1-ed14-45ef-89f3-583e87aaa9dc",
    artwork: "claude-architect-professional",
  },
  {
    title: "Claude Certified Developer - Professional",
    issuer: "Anthropic",
    issuedOn: "2026-12-29",
    href: "https://www.credly.com/badges/e9c40df9-2c6d-4a3c-8da1-8fadd7c6544f/public_url",
    artwork: "claude-developer-professional",
  },
  {
    title: "Claude Certified Architect - Foundations",
    issuer: "Anthropic",
    issuedOn: "2026-11-04",
    href: "https://www.credly.com/badges/039563eb-94a7-41cd-b083-dd58b1326419",
    artwork: "claude-architect-foundations",
  },
  {
    title: "Claude Certified Developer - Foundations",
    issuer: "Anthropic",
    issuedOn: "2026-10-26",
    href: "https://www.credly.com/badges/13eb11c2-9396-4a4b-9da1-a8bcbc6c22b7",
    artwork: "claude-developer-foundations",
  },
  {
    title: "Claude Certified Associate - Foundations",
    issuer: "Anthropic",
    issuedOn: "2026-11-10",
    href: "https://www.credly.com/badges/23e67df4-8892-4a2c-a765-4f5a7fb64b34",
    artwork: "claude-associate-foundations",
  },
];

const developmentCertifications: Certification[] = [
  {
    title: "Agent Evaluation and Observability with Claude",
    issuer: "Udacity",
    issuedOn: "2026-12-12",
    href: "https://www.udacity.com/certificate/e/8c65a76b-7268-4f4c-8ec1-7eee3994d296",
    artwork: "udacity-agent-evaluation",
  },
  {
    title: "Bounded Autonomy and Guardrails with Claude and Claude Code",
    issuer: "Udacity",
    issuedOn: "2026-12-11",
    href: "https://www.udacity.com/certificate/e/c4e3e020-f4af-11f1-a717-d34d562b75ba",
    artwork: "udacity-bounded-autonomy",
  },
  {
    title: "Harness Engineering with Claude and Claude Code",
    issuer: "Udacity",
    issuedOn: "2026-12-10",
    href: "https://www.udacity.com/certificate/e/78412c38-f431-11f1-a8ee-9ba1cf0ba225",
    artwork: "udacity-harness-engineering",
  },
  {
    title: "Web Dev & DevOps (0-100) | Cohort 2.0",
    issuer: "100xDevs",
    issuedOn: "2026-12-02",
    href: "https://100xdevs.com/verify-certificate/NDGvc4H7BEH1e-HfMwThp7Ok3x3FGPzNHFO1dXhY17A",
    artwork: "100xdevs",
    issuerLogo: true,
  },
  {
    title: "Web3 Cohort 3.0",
    issuer: "100xDevs",
    issuedOn: "2026-12-02",
    href: "https://100xdevs.com/share-certificate/cmx6kersf00ui0t0o1l2je12p",
    artwork: "100xdevs",
    issuerLogo: true,
  },
  {
    title: "Introduction to Front-End Development",
    issuedOn: "2022-12-16",
    issuer: "Meta via Coursera",
    href: "https://www.coursera.org/account/accomplishments/verify/AK579SJFNUH9",
    artwork: "meta",
    issuerLogo: true,
  },
  {
    title: "Programming with JavaScript",
    issuedOn: "2023-03-14",
    issuer: "Meta via Coursera",
    href: "https://www.coursera.org/account/accomplishments/verify/HLPQSDZ368JB",
    artwork: "meta",
    issuerLogo: true,
  },
];

// Each array renders under one heading. Add new credentials to the appropriate array above.
export const certificationGroups = [
  { id: "cloud-certifications", title: "Cloud", certifications: cloudCertifications },
  { id: "development-certifications", title: "Development", certifications: developmentCertifications },
];

export const certificationCount = certificationGroups.reduce(
  (total, group) => total + group.certifications.length,
  0,
);
