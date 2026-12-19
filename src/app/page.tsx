import HeroSection from "@/components/HeroSection";
import PortfolioLayout from "@/components/PortfolioLayout";
import PortfolioSection from "@/components/PortfolioSection";
import { profile } from "@/data/profile";
import { pageMetadata } from "@/lib/page-metadata";
import { sections } from "./sections";

export const metadata = pageMetadata(
  "/",
  `${profile.name} | React, TypeScript & Next.js Developer`,
  `Explore ${profile.name}’s healthcare work at Accenture, full-stack projects, live demos and performance case studies. Based in ${profile.location}.`,
);

export default function Home() {
  return (
    <PortfolioLayout>
      <HeroSection />
      {sections.map(({ id, title, content, className, headingSuffix, headingAction, note }) => (
        <PortfolioSection key={id} id={id} title={title} className={className}
          headingSuffix={headingSuffix} headingAction={headingAction} note={note}>
          {content}
        </PortfolioSection>
      ))}
    </PortfolioLayout>
  );
}
