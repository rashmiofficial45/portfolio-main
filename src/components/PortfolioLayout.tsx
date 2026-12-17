import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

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
      <Navbar currentPage={currentPage} />
      <div className="portfolio-frame">
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer showViewCount={currentPage === "/"} />
      </div>
    </div>
  );
}
