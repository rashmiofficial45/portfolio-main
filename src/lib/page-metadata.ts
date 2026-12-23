import type { Metadata } from "next";
import { profile } from "@/data/profile";

export const siteUrl = "https://www.rashmiranjanparija.in";
const socialPreview = {
  url: new URL("/social-preview.png", siteUrl),
  width: 1200,
  height: 630,
  alt: `${profile.name} · ${profile.role} · ${profile.specialties}`,
};

/** Resolve canonical and sharing URLs against the public origin even when rendering a preview. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, siteUrl);
  const fullTitle = path === "/" ? title : `${title} | ${profile.name}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website", url, siteName: profile.name, title: fullTitle, description,
      images: [socialPreview],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [socialPreview] },
  };
}
