import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [{ source: "/resume.pdf", destination: "/resume2.pdf", permanent: true }];
  },
};

export default nextConfig;
