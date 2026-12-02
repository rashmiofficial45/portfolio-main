import {
  ArrowUpRight, Code2, Download, FileText, Github, Linkedin, Mail, MapPin,
} from "lucide-react";
import { emailAddress, resume } from "@/data/profile";

const profileLinks = [
  {
    title: "GitHub",
    detail: "@rashmiofficial45",
    href: "https://github.com/rashmiofficial45",
    icon: Github,
  },
  {
    title: "LinkedIn",
    detail: "Work & experience",
    href: "https://www.linkedin.com/in/rashmi-ranjan-parija/",
    icon: Linkedin,
  },
  {
    title: "Resume",
    detail: "Download PDF",
    href: resume.href,
    filename: resume.filename,
    icon: FileText,
  },
];

export default function HeroSection() {
  return (
    <section id="hero" aria-labelledby="profile-title">
      <div className="portfolio-cover" aria-hidden="true">
        <div className="cover-rules" />
        <div className="cover-sheet">
          <span className="cover-mark">RP</span>
        </div>
      </div>

      <div className="profile-heading">
        <h1 id="profile-title">Rashmi Ranjan Parija</h1>
        <p>Full-stack developer</p>
      </div>
      <div className="profile-divider" aria-hidden="true" />

      <ul className="profile-overview" aria-label="Overview">
        <li><Code2 size={18} aria-hidden="true" /> React, Next.js &amp; Node.js</li>
        <li><MapPin size={18} aria-hidden="true" /> Bhubaneswar, India</li>
        <li><a href={`mailto:${emailAddress}`}><Mail size={18} aria-hidden="true" /> {emailAddress}</a></li>
      </ul>

      <ul className="profile-links" aria-label="Profile links">
        {profileLinks.map(({ title, detail, href, filename, icon: Icon }) => {
          const ActionIcon = filename ? Download : ArrowUpRight;
          return (
            <li key={title}>
              <a className="profile-card" href={href} download={filename} aria-label={filename ? "Download resume (PDF)" : undefined}>
                <Icon size={18} aria-hidden="true" />
                <span className="profile-card-copy">
                  <span className="card-title">{title}</span>
                  <span className="card-detail">{detail}</span>
                </span>
                <ActionIcon className="card-action" size={14} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
