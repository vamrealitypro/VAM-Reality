import type { NextConfig } from "next";
import { projectSlugRedirects } from "./lib/project-slugs";

const nextConfig: NextConfig = {
  async redirects() {
    return projectSlugRedirects.map(({ from, to }) => ({
      source: `/work/${from}`,
      destination: `/work/${to}`,
      permanent: true
    }));
  },
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" }
    ]
  }
};

export default nextConfig;
