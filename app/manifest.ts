import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Harmony Atlas Studio",
    short_name: "Harmony Atlas",
    description: "Advanced interactive harmony universe and composition workspace.",
    start_url: "/",
    display: "standalone",
    background_color: "#090b12",
    theme_color: "#8b5cf6",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
