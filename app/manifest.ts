import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "VAM Reality",
    short_name: "VAM",
    description:
      "VAM Reality creates immersive digital experiences through creative design, live event production, projection mapping and multimedia technology.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#142d5c",
    icons: [
      {
        src: "/vam-app-icon-192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "/vam-app-icon-512.png",
        sizes: "512x512",
        type: "image/png"
      }
    ]
  };
}
