import { BriefcaseBusiness, Download, Eye, Mail, MapPin } from "lucide-react";
import { SectionNote } from "@/components/PortfolioSection";
import { emailAddress, profile, resume } from "@/data/profile";

export default function HeroSection() {
  return (
    <section id="hero" aria-labelledby="profile-title">
      <div className="portfolio-cover" aria-hidden="true">
        <div className="cover-rules" />
        <div className="cover-sheet">
          <span className="cover-mark">{profile.initials}</span>
        </div>
      </div>

      <div className="profile-heading">
        <SectionNote text="Start here" side="right" />
        <h1 id="profile-title">{profile.name}</h1>
        <p>{profile.role} · {profile.specialties}</p>
      </div>
      <div className="profile-divider" aria-hidden="true" />

      <ul className="profile-overview" aria-label="Overview">
        <li><BriefcaseBusiness size={18} aria-hidden="true" /> {profile.experience}</li>
        <li><MapPin size={18} aria-hidden="true" /> {profile.location}</li>
        <li><a href={`mailto:${emailAddress}`}><Mail size={18} aria-hidden="true" /> {emailAddress}</a></li>
      </ul>

      <section className="profile-resume" aria-labelledby="resume-title">
        <div className="profile-resume-frame">
          <h2 id="resume-title">
            Resume
            <svg
              className="profile-resume-arrow"
              viewBox="0 0 248 24"
              preserveAspectRatio="none"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 16 C35 5 66 6 99 12 S152 21 183 13 Q214 5 244 11" strokeDasharray="6 5 4 5" vectorEffect="non-scaling-stroke" />
              <path d="M233 4 Q239 6 244 11 Q238 14 232 19" vectorEffect="non-scaling-stroke" />
            </svg>
          </h2>
          <div className="profile-resume-actions">
            <a href={resume.href} target="_blank" rel="noopener" aria-label="View Resume (opens in a new tab)">
              View Resume <Eye size={17} aria-hidden="true" />
            </a>
            <a href={resume.href} download={resume.filename}>Download Resume <Download size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </section>
  );
}
