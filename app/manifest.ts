import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AI Money Factory",
    short_name: "Money Factory",
    description: "Studio produksi konten video pendek berbantuan AI",
    start_url: "/",
    display: "standalone",
    background_color: "#101010",
    theme_color: "#171717",
    lang: "id",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
  };
}
