import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Marcelo Marreiros",
    short_name: "Marcelo",
    description: "C++ backend engineer focused on Bazel, gRPC, distributed systems, and retail POS modernization.",
    start_url: "/",
    display: "standalone",
    background_color: "#110d09",
    theme_color: "#110d09",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
