import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "VAM - Reality",
    short_name: "VAM - Reality",
    description:
      "VAM creates immersive digital experiences, concerts, projection mapping and technical production.",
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
