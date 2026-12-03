import HeroSection from "@/components/HeroSection";
import PortfolioLayout from "@/components/PortfolioLayout";
import PortfolioSection from "@/components/PortfolioSection";
import { sections } from "./sections";

export const revalidate = 3600;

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
