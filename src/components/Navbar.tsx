import { sections } from "@/app/sections";
import PortfolioControls from "@/components/PortfolioControls";

export default function Navbar() {
  const sectionLinks = sections.map(({ id, title, icon: Icon, keywords }) => ({
    href: `#${id}`,
    label: title,
    icon: <Icon size={17} aria-hidden="true" />,
    keywords,
  }));

  return (
    <header className="portfolio-header">
      <div className="portfolio-frame header-inner">
        <a href="#top" className="wordmark" aria-label="Rashmi Ranjan Parija, home">RP</a>
        <nav className="portfolio-nav" aria-label="Main navigation">
          {sections.filter(section => section.showInNav).map(({ id, title }) => (
            <a key={id} href={`#${id}`}>{title}</a>
          ))}
        </nav>
        <PortfolioControls sectionLinks={sectionLinks} />
      </div>
    </header>
  );
}
