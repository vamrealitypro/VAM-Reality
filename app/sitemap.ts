import type { MetadataRoute } from "next";

const siteUrl = "https://vamreality.pro";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/contact", "/services", "/work"];

  return pages.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  }));
}