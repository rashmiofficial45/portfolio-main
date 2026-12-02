import { BriefcaseBusiness } from "lucide-react";

export default function AboutSection() {
  return (
    <>
      <section id="about" className="portfolio-section" aria-labelledby="about-title">
        <div className="section-heading"><h2 id="about-title">About</h2></div>
        <p className="section-copy">
          I build web apps from the interface to the API. My interest in web development started
          while studying computer science, and my projects span course publishing, real-time file
          storage, and interactive drawing tools.
        </p>
      </section>
      <section id="experience" className="portfolio-section" aria-labelledby="experience-title">
        <div className="section-heading"><h2 id="experience-title">Experience</h2></div>
        <article className="experience-item">
          <span className="icon-tile">
            <BriefcaseBusiness size={18} aria-hidden="true" />
          </span>
          <div>
            <h3>Associate Software Engineer</h3>
            <p className="experience-company">Accenture</p>
            <p className="section-copy">
              Worked on React and Node.js applications, integrated APIs, and improved app performance.
            </p>
          </div>
        </article>
      </section>
    </>
  );
}
