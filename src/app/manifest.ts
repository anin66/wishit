import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "WishIt — Couples Wishlist & Together Studio",
    short_name: "WishIt",
    description:
      "Cute cartoonic wishlist, gifting, and co-study space for couples.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FAF8F4",
    theme_color: "#121318",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
