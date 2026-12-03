type EducationEntry = {
  id: string;
  institution: string;
  degree: string;
  location: string;
  graduationYear: number;
  cgpa?: string;
};

export const education: EducationEntry[] = [
  {
    id: "ravenshaw-itm",
    institution: "Ravenshaw University",
    degree: "Bachelor of Science in Information Technology Management (B.Sc. ITM)",
    location: "Odisha, India",
    graduationYear: 2023,
    cgpa: "8.86/10",
  },
];
