import PortfolioControls from "@/components/PortfolioControls";

export default function Navbar() {
  return (
    <header className="portfolio-header">
      <div className="portfolio-frame header-inner">
        <a href="#top" className="wordmark" aria-label="Rashmi Ranjan Parija, home">RP</a>
        <nav className="portfolio-nav" aria-label="Main navigation">
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
        <PortfolioControls />
      </div>
    </header>
  );
}
