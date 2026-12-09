import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WishIt — Couples Wishlist & Together Studio",
    short_name: "WishIt",
    description:
      "Cute cartoonic wishlist, gifting, and co-study space for couples.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F4",
    theme_color: "#121318",
    orientation: "portrait",
    icons: [
      {
        src: "/pwa-icon",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
