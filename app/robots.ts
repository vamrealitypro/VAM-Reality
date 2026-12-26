import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "Googlebot",
        allow: ["/", "/admin/login"],
        disallow: "/admin"
      },
      {
        userAgent: "Googlebot-Image",
        allow: "/",
        disallow: "/admin"
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: "/admin"
      }
    ],
    host: "https://www.vamreality.pro",
    sitemap: "https://www.vamreality.pro/sitemap.xml"
  };
}