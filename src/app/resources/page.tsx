import { ArrowDown, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import PortfolioLayout from "@/components/PortfolioLayout";
import PortfolioSection from "@/components/PortfolioSection";
import ResourceList from "@/components/ResourceList";
import { resourceGroups, resourcesPath } from "@/data/resources";

export const metadata = pageMetadata(
  resourcesPath,
  "Resources",
  "Engineering guides for React, Next.js, and MongoDB, plus foundational and recent AI research.",
);

/** Group IDs double as shareable fragments. Preserve them when renaming a topic. */
export default function ResourcesPage() {
  return (
    <PortfolioLayout currentPage={resourcesPath}>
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
          <ResourceList items={items} />
        </PortfolioSection>
      ))}
    </PortfolioLayout>
  );
}
