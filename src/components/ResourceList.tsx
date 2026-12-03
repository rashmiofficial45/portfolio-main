import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { featuredResources, resourcesPath, type Resource } from "@/data/resources";

export default function ResourceList({
  items,
  preview = false,
}: {
  items: readonly Resource[];
  preview?: boolean;
}) {
  return (
    <ul className={preview ? "resource-list resource-preview" : "resource-list"}>
      {items.map(({ title, source, description, href }) => (
        <li key={href}>
          <a className="resource-link" href={href} target="_blank" rel="noopener noreferrer">
            <div>
              <h3>{title}</h3>
              <p className="resource-source">{source}</p>
              {!preview && <p className="resource-description">{description}</p>}
            </div>
            <ArrowUpRight size={preview ? 16 : 17} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function FeaturedResources() {
  return (
    <>
      <ResourceList items={featuredResources} preview />
      <Link className="resources-browse" href={resourcesPath}>
        Browse resources <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </>
  );
}
