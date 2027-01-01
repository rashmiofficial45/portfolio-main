import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="portfolio-footer" id="portfolio-footer">
      <span>© {profile.name}</span>
      <a href="#top">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
    </footer>
  );
}
