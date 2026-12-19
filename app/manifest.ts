import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "VAM — Multimedia Design & Execution Studio",
    short_name: "VAM",
    description:
      "VAM creates immersive digital experiences, concerts, projection mapping and technical production.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b1320",
    theme_color: "#0b1320",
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
