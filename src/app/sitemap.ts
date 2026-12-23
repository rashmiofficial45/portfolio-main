import type { MetadataRoute } from "next";
import { infraMindPath } from "@/data/inframind";
import { performanceStudiesPath } from "@/data/performance-studies";
import { resourcesPath } from "@/data/resources";
import { siteUrl } from "@/lib/page-metadata";

/** Include standalone pages here. Fragment links share their parent page’s canonical URL. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", resourcesPath, performanceStudiesPath, infraMindPath, "/case-studies/raynote"].map(path => ({
    url: new URL(path, siteUrl).href,
  }));
}
