import { ArrowUp } from "lucide-react";
import PortfolioViewCount from "@/components/PortfolioViewCount";
import { profile } from "@/data/profile";

export default function Footer({ showViewCount }: { showViewCount: boolean }) {
  return (
    <footer className="portfolio-footer" id="portfolio-footer">
      <span>© {profile.name}</span>
      <a href="#top">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
      {showViewCount && <PortfolioViewCount />}
    </footer>
  );
}
