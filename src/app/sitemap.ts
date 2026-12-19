import type { MetadataRoute } from "next";
import { performanceStudiesPath } from "@/data/performance-studies";
import { resourcesPath } from "@/data/resources";
import { siteUrl } from "@/lib/page-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", resourcesPath, performanceStudiesPath, "/case-studies/raynote"].map(path => ({
    url: new URL(path, siteUrl).href,
  }));
}
