import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PortfolioHaptics from "@/components/PortfolioHaptics";

/** Pass the current route on subpages so navigation and the homepage view counter stay in sync. */
export default function PortfolioLayout({
  children,
  currentPage = "/",
}: {
  children: ReactNode;
  currentPage?: string;
}) {
  return (
    <div className="portfolio" id="top">
      <a className="skip-link" href="#main-content">Skip to content</a>
      {/* Shared across the homepage, resource library and case studies. */}
      <Navbar currentPage={currentPage} />
      <div className="portfolio-frame">
        <main id="main-content" tabIndex={-1}>
          {/* Place shared in-frame content before or after children to surround every page. */}
          {children}
        </main>
        <Footer showViewCount={currentPage === "/"} />
      </div>
      <PortfolioHaptics />
    </div>
  );
}
