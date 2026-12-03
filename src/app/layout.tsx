import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import "./portfolio.css";

export const metadata: Metadata = {
  title: "Rashmi Ranjan Parija | Full-stack developer",
  description: "Portfolio of Rashmi Ranjan Parija, a full-stack developer based in Bhubaneswar, India.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
