import { House } from "lucide-react";
import Link from "next/link";
import HomePageLink from "@/components/HomePageLink";
import { sections } from "@/app/sections";
import PortfolioControls from "@/components/PortfolioControls";
import { profile } from "@/data/profile";

export default function Navbar({ currentPage }: { currentPage: string }) {
  // On subpages, section fragments must resolve against the homepage.
  const homePrefix = currentPage === "/" ? "" : "/";
  const homeHref = `${homePrefix}#top`;
  const sectionLinks = sections.map(({ id, title, href, icon: Icon, keywords, showInNav }) => ({
    href: href ?? `${homePrefix}#${id}`,
    label: title,
    icon: <Icon size={17} aria-hidden="true" />,
    keywords,
    showInNav,
    restoreOnBack: currentPage === "/" && Boolean(href),
  }));
  const searchLinks = [
    { href: homeHref, label: "Home", icon: <House size={17} aria-hidden="true" />, keywords: "profile introduction" },
    ...sectionLinks,
  ];

  return (
    <header className="portfolio-header">
      {/* Add shared header controls in PortfolioControls. Section links come from showInNav. */}
      <div className="portfolio-frame header-inner">
        <Link href={homeHref} className="wordmark" aria-label={`${profile.initials}, ${profile.name} home`}>{profile.initials}</Link>
        <nav className="portfolio-nav" aria-label="Main navigation">
          {sectionLinks.filter(section => section.showInNav).map(({ href, label, restoreOnBack }) => (
            restoreOnBack ?
              <HomePageLink key={href} returnTo="navigation" href={href} prefetch={false}>{label}</HomePageLink> :
              <Link key={href} href={href} prefetch={false} aria-current={href === currentPage ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <PortfolioControls sectionLinks={searchLinks} />
      </div>
    </header>
  );
}
