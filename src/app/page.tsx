import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import PortfolioSection from "@/components/PortfolioSection";
import { sections } from "./sections";
import "./portfolio.css";

export default function Home() {
  return (
    <div className="portfolio" id="top">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <div className="portfolio-frame">
        <main id="main-content" tabIndex={-1}>
          <HeroSection />
          {sections.map(({ id, title, content, className, headingSuffix, headingAction, note }) => (
            <PortfolioSection key={id} id={id} title={title} className={className}
              headingSuffix={headingSuffix} headingAction={headingAction} note={note}>
              {content}
            </PortfolioSection>
          ))}
        </main>
        <Footer />
      </div>
    </div>
  );
}
