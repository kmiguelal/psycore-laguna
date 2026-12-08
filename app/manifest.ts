import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "PsyCore Laguna", short_name: "PsyCore", start_url: "/dashboard", display: "standalone",
    background_color: "#f4f1ea", theme_color: "#0f3d3e", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
