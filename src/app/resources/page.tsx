import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import PortfolioLayout from "@/components/PortfolioLayout";
import PortfolioSection from "@/components/PortfolioSection";
import { resourceGroups } from "@/data/resources";

export const metadata: Metadata = {
  title: "Resources | Rashmi Ranjan Parija",
  description: "Engineering guides for React, Next.js, and MongoDB, plus foundational and recent AI research.",
};

export default function ResourcesPage() {
  return (
    <PortfolioLayout currentPage="/resources">
      <header className="profile-heading resources-heading">
        <Link href="/" className="resources-back"><ArrowLeft size={15} aria-hidden="true" /> Portfolio</Link>
        <h1>Resources</h1>
        <p>Practical engineering guides and research on how AI systems are built and evaluated.</p>
        <nav className="resources-index" aria-label="Resource topics">
          {resourceGroups.map(({ id, title }) => (
            <a key={id} href={`#${id}`}>{title}<ArrowDown size={13} aria-hidden="true" /></a>
          ))}
        </nav>
      </header>
      {resourceGroups.map(({ id, title, items }) => (
        <PortfolioSection key={id} id={id} title={title}>
          <ul className="resource-list">
            {items.map(({ title, source, description, href }) => (
              <li key={href}>
                <a className="resource-link" href={href} target="_blank" rel="noopener noreferrer">
                  <div>
                    <h3>{title}</h3>
                    <p className="resource-source">{source}</p>
                    <p className="resource-description">{description}</p>
                  </div>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </PortfolioSection>
      ))}
    </PortfolioLayout>
  );
}
