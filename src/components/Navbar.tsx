import { House } from "lucide-react";
import Link from "next/link";
import { sections } from "@/app/sections";
import PortfolioControls from "@/components/PortfolioControls";
import { profile } from "@/data/profile";

export default function Navbar({ currentPage }: { currentPage: string }) {
  const homePrefix = currentPage === "/" ? "" : "/";
  const homeHref = `${homePrefix}#top`;
  const sectionLinks = sections.map(({ id, title, href, icon: Icon, keywords, showInNav }) => ({
    href: href ?? `${homePrefix}#${id}`,
    label: title,
    icon: <Icon size={17} aria-hidden="true" />,
    keywords,
    showInNav,
  }));
  const searchLinks = [
    { href: homeHref, label: "Home", icon: <House size={17} aria-hidden="true" />, keywords: "profile introduction" },
    ...sectionLinks,
  ];

  return (
    <header className="portfolio-header">
      <div className="portfolio-frame header-inner">
        <Link href={homeHref} className="wordmark" aria-label={`${profile.initials}, ${profile.name} home`}>{profile.initials}</Link>
        <nav className="portfolio-nav" aria-label="Main navigation">
          {sectionLinks.filter(section => section.showInNav).map(({ href, label }) => (
            <Link key={href} href={href} prefetch={false} aria-current={href === currentPage ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <PortfolioControls sectionLinks={searchLinks} />
      </div>
    </header>
  );
}
