import { ArrowRight } from "lucide-react";
import HomePageLink from "@/components/HomePageLink";
import { featuredResources, resourcesPath, type Resource } from "@/data/resources";

/** The homepage preview shares titles and destinations with the library but omits the longer descriptions. */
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
          <a className="resource-link" href={href} rel="noreferrer">
            <div>
              <h3>{title}</h3>
              <p className="resource-source">{source}</p>
              {!preview && <p className="resource-description">{description}</p>}
            </div>
            <ArrowRight size={preview ? 16 : 17} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Add homepage-only controls here. ResourceList above also renders on the full library page. */
export function FeaturedResources() {
  return (
    <>
      <ResourceList items={featuredResources} preview />
      <HomePageLink returnTo="browse" className="resources-browse" href={resourcesPath}>
        Browse resources <ArrowRight size={14} aria-hidden="true" />
      </HomePageLink>
    </>
  );
}
