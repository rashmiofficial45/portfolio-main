import { Code2, Download, Eye, FileText, Mail, MapPin } from "lucide-react";
import { SectionNote } from "@/components/PortfolioSection";
import { emailAddress, resume } from "@/data/profile";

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
        <SectionNote text="Start here" side="right" />
        <h1 id="profile-title">Rashmi Ranjan Parija</h1>
        <p>Full-stack developer <span aria-hidden="true">·</span> 3+ years of experience</p>
      </div>
      <div className="profile-divider" aria-hidden="true" />

      <ul className="profile-overview" aria-label="Overview">
        <li><Code2 size={18} aria-hidden="true" /> React, Next.js &amp; Node.js</li>
        <li><MapPin size={18} aria-hidden="true" /> Bhubaneswar, India</li>
        <li><a href={`mailto:${emailAddress}`}><Mail size={18} aria-hidden="true" /> {emailAddress}</a></li>
      </ul>

      <section className="profile-resume" aria-labelledby="resume-title">
        <div className="profile-resume-frame">
          <div className="profile-resume-label">
            <FileText size={23} aria-hidden="true" />
            <h2 id="resume-title">Resume</h2>
          </div>
          <div className="profile-resume-actions">
            <a href={resume.href} target="_blank" rel="noopener" aria-label="View PDF (opens in a new tab)">
              View PDF <Eye size={17} aria-hidden="true" />
            </a>
            <a href={resume.href} download={resume.filename}>Download PDF <Download size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </section>
  );
}
